import { h, render } from "preact";

import { SearchRenderer } from "../search/Search";
import searchCss from "../search/search.css";

import { RangeRenderer } from "../range/Range";
import rangeCss from "../range/range.css";

function ensureStyle(domElement, key, cssText) {
  if (!domElement || !cssText) {
    return;
  }

  const attr = "data-single-spa-style";
  const existing = domElement.querySelector(`style[${attr}="${key}"]`);
  if (existing) {
    return;
  }

  const style = document.createElement("style");
  style.setAttribute(attr, key);
  style.textContent = cssText;
  domElement.prepend(style);
}

function createPreactParcel(Component, { cssKey, cssText } = {}) {
  return {
    bootstrap: () => Promise.resolve(),

    mount: (props) => {
      const domElement = props.domElement;

      ensureStyle(domElement, cssKey, cssText);

      const customProps = {
        ...props,

        // Normalized change bridge so the Angular directive can
        // listen on the placeholder element and forward to FormJS.
        onChange: (change) => {
          if (typeof props.onChange === "function") {
            props.onChange(change);
          }

          if (domElement) {
            domElement.dispatchEvent(
              new CustomEvent("single-spa-parcel-change", {
                detail: change,
                bubbles: true,
                composed: true,
              })
            );
          }
        },
      };

      render(h(Component, customProps), domElement);
      return Promise.resolve();
    },

    update: (props) => {
      const domElement = props.domElement;

      ensureStyle(domElement, cssKey, cssText);

      const customProps = {
        ...props,
        onChange: (change) => {
          if (typeof props.onChange === "function") {
            props.onChange(change);
          }

          if (domElement) {
            domElement.dispatchEvent(
              new CustomEvent("single-spa-parcel-change", {
                detail: change,
                bubbles: true,
                composed: true,
              })
            );
          }
        },
      };

      render(h(Component, customProps), domElement);
      return Promise.resolve();
    },

    unmount: (props) => {
      render(null, props.domElement);
      return Promise.resolve();
    },
  };
}

export const searchParcel = createPreactParcel(SearchRenderer, {
  cssKey: "custom-components-search",
  cssText: searchCss,
});

export const rangeParcel = createPreactParcel(RangeRenderer, {
  cssKey: "custom-components-range",
  cssText: rangeCss,
});
