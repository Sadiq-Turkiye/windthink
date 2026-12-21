import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Globe2, Search, Check, X } from 'lucide-react'
import { Caret } from './Icons.jsx'
import { COUNTRIES } from '../data/countries.js'

// Countries WINDTHINK works in most, shown first when the search box is empty.
const SUGGESTED = ['TR', 'DE', 'RO', 'SA', 'UA', 'BA', 'ME', 'BY']
const ALIASES = { TR: 'turkey', GB: 'uk england britain', US: 'usa america', AE: 'uae emirates', CD: 'congo drc', XK: 'kosovo' }

const fold = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ı/g, 'i')
const INDEX = COUNTRIES.map(country => ({ ...country, key: fold(`${country.name} ${ALIASES[country.code] || ''}`) }))

export default function CountrySelect({ id, name, value, onChange }) {
  const listId = useId()
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const selected = COUNTRIES.find(country => country.code === value)

  const options = useMemo(() => {
    const q = fold(query.trim())
    if (!q) {
      const top = SUGGESTED.map(code => INDEX.find(c => c.code === code)).filter(Boolean)
      return [...top.map(c => ({ ...c, group: 'Suggested' })), ...INDEX.filter(c => !SUGGESTED.includes(c.code)).map(c => ({ ...c, group: 'All countries' }))]
    }
    const starts = INDEX.filter(c => c.key.startsWith(q) || c.key.includes(` ${q}`))
    const rest = INDEX.filter(c => !starts.includes(c) && (c.key.includes(q) || c.code.toLowerCase() === q))
    return [...starts, ...rest]
  }, [query])

  const choose = country => {
    onChange(country ? country.code : '')
    setOpen(false)
    setQuery('')
  }

  useEffect(() => {
    if (!open) return
    const close = event => { if (!rootRef.current?.contains(event.target)) { setOpen(false); setQuery('') } }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const openList = () => {
    if (open) return
    const index = selected && !query ? options.findIndex(o => o.code === selected.code) : 0
    setActive(Math.max(index, 0))
    setOpen(true)
  }

  const onKeyDown = event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return openList()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive(index => Math.min(Math.max(index + step, 0), options.length - 1))
    } else if (event.key === 'Home' && open) { event.preventDefault(); setActive(0) }
    else if (event.key === 'End' && open) { event.preventDefault(); setActive(options.length - 1) }
    else if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (options[active]) choose(options[active])
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
      setQuery('')
    } else if (event.key === 'Tab' && open) {
      setOpen(false)
      setQuery('')
    }
  }

  const activeId = open && options[active] ? `${listId}-${options[active].code}` : undefined

  return (
    <div className={`country-select input-wrap${open ? ' is-open' : ''}`} ref={rootRef}>
      {open ? <Search className="field-icon" aria-hidden="true" /> : <Globe2 className="field-icon" aria-hidden="true" />}
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        autoComplete="off"
        spellCheck="false"
        placeholder={open && selected ? selected.name : open ? 'Type to search' : 'Select your country'}
        value={open ? query : selected?.name || ''}
        onChange={event => { setQuery(event.target.value); setActive(0); setOpen(true) }}
        onFocus={openList}
        onClick={openList}
        onKeyDown={onKeyDown}
      />
      <input type="hidden" name={name} value={value} />
      {selected && !open
        ? <button type="button" className="country-clear" aria-label="Clear country" onClick={() => { choose(null); inputRef.current?.focus() }}><X aria-hidden="true" /></button>
        : <Caret />}
      {open && (
        <ul className="country-list" id={listId} role="listbox" aria-label="Countries" ref={listRef}>
          {options.length === 0 && <li className="country-empty" role="presentation">No country matches “{query}”</li>}
          {options.map((country, index) => {
            const heading = !query && country.group !== options[index - 1]?.group
            const isSelected = country.code === value
            return [
              heading && <li key={`h-${country.group}`} className="country-group" role="presentation">{country.group}</li>,
              <li
                key={country.code}
                id={`${listId}-${country.code}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                className={`country-option${index === active ? ' is-active' : ''}${isSelected ? ' is-selected' : ''}`}
                onPointerDown={event => event.preventDefault()}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(country)}
              >
                <span>{country.name}</span>
                {isSelected ? <Check aria-hidden="true" /> : <small>{country.code}</small>}
              </li>
            ]
          })}
        </ul>
      )}
    </div>
  )
}
