import register from 'preact-custom-element';
import { SearchRenderer } from './Search';
import css from './search.css';
import { html } from 'htm/preact/index.js';

const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

const SearchRendererWrapper = (props) => {
  const propsToPass = { ...props };

  // Parse JSON props if they are strings
  ['field', 'errors'].forEach(prop => {
    if (typeof propsToPass[prop] === 'string') {
      try {
        propsToPass[prop] = JSON.parse(propsToPass[prop]);
      } catch (err) {
        console.warn(`Failed to parse ${prop}`, err);
      }
    }
  });

  return html`<${SearchRenderer} ...${propsToPass} />`;
};

register(SearchRendererWrapper, 'custom-search', ['field', 'getToken', 'value', 'disabled', 'readonly', 'errors'], {
  shadow: true,
  css: sheet
});
