import { h } from "preact";

// 1. Define the React/Preact Component separately
function CustomSearchComponent(props: any) {
  const { field, value, disabled, readonly, onChange } = props;

  return h("custom-search", {
    class: "fjs-form-field custom-search",
    label: field.label,
    // Explicitly pass only what we need.
    // Spreading ...props passes 'field' object as an attribute, causing "[object Object]"
    disabled,
    readonly,
    onchange: (event: any) => {
      // handle change
      const newValue =
        event.detail !== undefined ? event.detail : event.target.value;
      console.log("Custom search changed", newValue);
      onChange && onChange({ value: newValue });
    },
  });
}

function CustomRangeComponent(props: any) {
  const { field, value, disabled, readonly, onChange } = props;

  return h("custom-range", {
    class: "fjs-form-field custom-range",
    label: field.label,
    value,
    disabled,
    readonly,
    onchange: (event: any) => {
      // handle change
      const newValue =
        event.detail !== undefined ? event.detail : event.target.value;
      console.log("Custom range changed", newValue);
      onChange && onChange({ value: newValue });
    },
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
