import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnInit,
  ViewChild,
  ElementRef,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Form } from "@bpmn-io/form-js";
import { CustomFormModule } from "./custom-form-extension";
import schema from "./schema.json";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: "./app.html",
  styleUrl: "./app.scss",
})
export class AppComponent implements OnInit {
  @ViewChild("formContainer", { static: true }) formContainer!: ElementRef;
  version = "20";
  form: any;

  ngOnInit() {
    this.form = new Form({
      container: this.formContainer.nativeElement,
      additionalModules: [CustomFormModule],
    });

    this.form.importSchema(schema);
  }
  onChangeSearch(event: any) {
    console.log("Search changed:", event);
  }
  onChangeRange(event: any) {
    console.log("Select changed:", event);
  }
  getToken() {
    return (window as any).getToken ? (window as any).getToken() : "";
  }
}
