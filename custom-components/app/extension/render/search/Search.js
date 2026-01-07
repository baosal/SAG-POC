import classNames from "classnames";

/*
 * Import components and utilities from our extension API. Warning: for demo experiments only.
 */
import {
  Errors,
  FormContext,
  Textfield,
  Description,
  Label,
} from "@bpmn-io/form-js";

import { h } from "preact";
import { useContext, useState, useEffect, useMemo } from "preact/hooks";

import SearchIcon from "./search.svg";

export const searchType = "search";

/*
 * This is the rendering part of the custom field. We use `htm` to
 * to render our components without the need of extra JSX transpilation.
 */
export function SearchRenderer(props) {
  const {
    disabled,
    errors = [],
    field = {},
    getToken,
    readonly,
    value = "",
  } = props;

  const { description, id, label, placeholder = "Search..." } = field;

  const context = useContext(FormContext);
  const formId = context ? context.formId : "custom-form";

  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [internalValue, setInternalValue] = useState(value);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const tokenString = useMemo(() => {
    if (getToken && typeof getToken === "function") {
      return JSON.stringify(getToken());
    }
    return null;
  }, [getToken]);

  // Mockup data
  const mockupData = [
    { id: 1, name: "Apple", category: "Fruit" },
    { id: 2, name: "Orange", category: "Fruit" },
    { id: 3, name: "Banana", category: "Fruit" },
    { id: 4, name: "Carrot", category: "Vegetable" },
    { id: 5, name: "Date", category: "Fruit" },
    { id: 6, name: "Eggplant", category: "Vegetable" },
    { id: 7, name: "Fig", category: "Fruit" },
    { id: 8, name: "Grape", category: "Fruit" },
    { id: 9, name: "Honeydew", category: "Fruit" },
  ];

  // Perform search with 1s delay
  useEffect(() => {
    if (!internalValue || internalValue.trim() === "") {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      const results = mockupData.filter(
        (item) =>
          item.name.toLowerCase().includes(internalValue.toLowerCase()) ||
          item.category.toLowerCase().includes(internalValue.toLowerCase())
      );
      setSearchResults(results);
      setIsSearching(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [internalValue]);

  const errorMessageId =
    errors.length === 0 ? undefined : `${prefixId(id, formId)}-error-message`;

  const onInput = ({ target }) => {
    setInternalValue(target.value);
  };

  const onSelect = (e, item) => {
    setInternalValue(item.name);
    setSearchResults([]);

    if (typeof props.onChange === "function") {
      props.onChange({
        field,
        value: item.name,
      });
    }
    e.target.dispatchEvent(
      new CustomEvent("onChange", {
        bubbles: true,
        composed: true,
        detail: {
          field,
          value: item.name,
        },
      })
    );
  };

  const onClear = (e) => {
    setInternalValue("");
    setSearchResults([]);

    if (typeof props.onChange === "function") {
      props.onChange({
        field,
        value: "",
      });
    } else {
      e.target.dispatchEvent(
        new CustomEvent("search-change", {
          bubbles: true,
          composed: true,
          detail: {
            field,
            value: "",
          },
        })
      );
    }
  };
  return (
    <div class={formFieldClasses(searchType, { errors, disabled, readonly })}>
      I reviced props value:
      <small
        style={{
          display: "block",
          color: "#999",
          fontSize: "0.8em",
          marginBottom: "4px",
        }}
      >
        {tokenString}
      </small>
      <Label id={prefixId(id, formId)} label={label} />
      <div class="search-group">
        <div class="search-icon">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M21 21L16.65 16.65"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <input
          type="search"
          class="search-input"
          disabled={disabled}
          id={prefixId(id, formId)}
          onInput={onInput}
          placeholder={placeholder}
          readonly={readonly}
          value={internalValue}
          aria-describedby={errorMessageId}
        />
        {internalValue && !disabled && !readonly ? (
          <button
            type="button"
            class="search-clear"
            onClick={onClear}
            aria-label="Clear search"
          >
            ×
          </button>
        ) : null}
        {isSearching && internalValue ? (
          <div class="search-dropdown">
            <div class="search-loading">Searching...</div>
          </div>
        ) : null}
        {!isSearching && searchResults.length > 0 ? (
          <div class="search-dropdown">
            <div class="search-results">
              {searchResults.map((item) => (
                <div
                  key={item.id}
                  class="search-result-item"
                  onClick={(e) => onSelect(e, item)}
                >
                  <strong>{item.name}</strong>
                  <span class="search-result-category">{item.category}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {!isSearching && internalValue && searchResults.length === 0 ? (
          <div class="search-dropdown">
            <div class="search-no-results">No results found</div>
          </div>
        ) : null}
      </div>
      <Description description={description} />
      <Errors errors={errors} id={errorMessageId} />
    </div>
  );
}

/*
 * This is the configuration part of the custom field. It defines
 * the schema type, UI label and icon, palette group, properties panel entries
 * and much more.
 */
SearchRenderer.config = {
  /* we can extend the default configuration of existing fields */
  ...Textfield.config,
  type: searchType,
  label: "Search",
  iconUrl: `data:image/svg+xml,${encodeURIComponent(SearchIcon)}`,
  propertiesPanelEntries: [
    "key",
    "label",
    "description",
    "placeholder",
    "disabled",
    "readonly",
  ],
};

// helper //////////////////////

function formFieldClasses(
  type,
  { errors = [], disabled = false, readonly = false } = {}
) {
  if (!type) {
    throw new Error("type required");
  }

  return classNames("fjs-form-field", `fjs-form-field-${type}`, {
    "fjs-has-errors": errors.length > 0,
    "fjs-disabled": disabled,
    "fjs-readonly": readonly,
  });
}

function prefixId(id, formId) {
  if (formId) {
    return `fjs-form-${formId}-${id}`;
  }

  return `fjs-form-${id}`;
}
