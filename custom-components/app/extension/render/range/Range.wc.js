import register from 'preact-custom-element';
import { RangeRenderer } from './Range';
import css from './range.css';
import { html } from 'htm/preact/index.js';
import { useRef } from 'preact/hooks';

const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

const RangeRendererWrapper = (props) => {
  const rootRef = useRef(null);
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

  propsToPass.onChange = (e) => {
    if (rootRef.current) {
        const host = rootRef.current.getRootNode().host;
        if (host) {
             host.dispatchEvent(new CustomEvent('custom-range', {
                 detail: e,
                 bubbles: true,
                 composed: true
             }));
        }
    }
  };

  return html`<div ref=${rootRef} style="display: contents"><${RangeRenderer} ...${propsToPass} /></div>`;
};

register(RangeRendererWrapper, 'custom-range', ['field', 'value', 'disabled', 'readonly', 'errors'], {
  shadow: true,
  css: sheet
});
