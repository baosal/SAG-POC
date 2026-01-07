import { RangeRenderer, rangeType } from './range/Range';
import { SearchRenderer, searchType } from './search/Search.dev';

/*
 * This is the module definition of the custom field. This goes
 * into the Form instance via `additionalModules`.
 */
class CustomFormFields {
  constructor(formFields) {
    formFields.register(rangeType, RangeRenderer);
    formFields.register(searchType, SearchRenderer);
  }
}


export default {
  __init__: [ 'customFields' ],
  customFields: [ 'type', CustomFormFields ]
};