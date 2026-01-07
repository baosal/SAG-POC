import { h } from "preact";
import { useEffect, useRef } from "preact/hooks";

function ParcelPlaceholder(props: any) {
  const { parcel, parcelProps } = props;
  const elRef = useRef<HTMLDivElement>(null);

  const setRef = (el: HTMLDivElement | null) => {
    elRef.current = el;
    if (!el) {
      return;
    }

    (el as any).__singleSpaParcelProps = parcelProps;

    el.dispatchEvent(
      new CustomEvent("single-spa-parcel-props", {
        detail: { parcel, props: parcelProps },
        bubbles: true,
        composed: true,
      })
    );
  };

  useEffect(() => {
    const el = elRef.current;
    if (!el) {
      return;
    }
    (el as any).__singleSpaParcelProps = parcelProps;

    el.dispatchEvent(
      new CustomEvent("single-spa-parcel-props", {
        detail: { parcel, props: parcelProps },
        bubbles: true,
        composed: true,
      })
    );
  }, [parcel, parcelProps]);

  // Avoid introducing extra layout boxes; the parcel will render inside.
  return h("div", {
    ref: setRef as any,
    style: "display: contents",
    "data-parcel": parcel,
  });
}

// 1. Define the React/Preact Component separately
function CustomSearchComponent(props: any) {
  const parcelProps = {
    ...props,
    getToken: () =>
      (window as any).getToken ? (window as any).getToken() : "",
  };

  return h(ParcelPlaceholder as any, {
    parcel: "search",
    parcelProps,
  });
}

function CustomRangeComponent(props: any) {
  const parcelProps = {
    ...props,
    getToken: () =>
      (window as any).getToken ? (window as any).getToken() : "",
  };

  return h(ParcelPlaceholder as any, {
    parcel: "range",
    parcelProps,
  });
}

// 2. Attach config to the Component (static property)
(CustomSearchComponent as any).config = {
  type: "custom-search",
  label: "Custom Search",
  group: "custom",
  scored: true,
  sanitizeLabel: false,
  create: (field: any) => {
    return {
      ...field,
      type: "custom-search",
    };
  },
};

(CustomRangeComponent as any).config = {
  type: "custom-range",
  label: "Custom Range",
  group: "custom",
  scored: true,
  sanitizeLabel: false,
  create: (field: any) => {
    return {
      ...field,
      type: "custom-range",
    };
  },
};

// 3. The Service that registers the component
export class CustomFormExtension {
  static $inject = ["formFields"];

  constructor(formFields: any) {
    // Register the Component, NOT the service instance ('this')
    formFields.register("custom-search", CustomSearchComponent);
    formFields.register("custom-range", CustomRangeComponent);
  }
}

export const CustomFormModule = {
  __init__: ["customFormExtension"],
  customFormExtension: ["type", CustomFormExtension],
};
