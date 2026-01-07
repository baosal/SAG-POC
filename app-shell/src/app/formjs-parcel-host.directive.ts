import {
  Directive,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
} from "@angular/core";
import { mountRootParcel } from "single-spa";

type ParcelConfig = any;

type MountedParcel = {
  unmount: () => Promise<unknown>;
  update?: (props: any) => Promise<unknown>;
};

@Directive({
  selector: "[formJsParcelHost]",
  standalone: true,
})
export class FormJsParcelHostDirective implements OnInit, OnDestroy {
  @Input("formJsParcelHost") parcels: Record<string, ParcelConfig> = {};

  private observer?: MutationObserver;
  private mounted = new WeakMap<Element, MountedParcel>();
  private cleanupListeners: Array<() => void> = [];

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      this.mountExisting();
      this.observe();
      this.bindPropUpdateEvents();
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.cleanupListeners.forEach((fn) => fn());
    this.cleanupListeners = [];

    const placeholders =
      this.host.nativeElement.querySelectorAll("[data-parcel]");
    placeholders.forEach((el) => void this.unmount(el));
  }

  private bindPropUpdateEvents(): void {
    const el = this.host.nativeElement;

    const onProps = (event: Event) => {
      const custom = event as CustomEvent;
      const target = custom.target as HTMLElement | null;

      if (!target || !this.isParcelPlaceholder(target)) {
        return;
      }

      const parcelName = target.getAttribute("data-parcel") || "";
      const parcelProps =
        (custom.detail && custom.detail.props) ||
        (target as any).__singleSpaParcelProps;

      const mounted = this.mounted.get(target);
      if (mounted && typeof mounted.update === "function") {
        void mounted.update({
          domElement: target,
          ...(parcelProps || {}),
          parcelName,
        });
      }
    };

    el.addEventListener("single-spa-parcel-props", onProps as EventListener);
    this.cleanupListeners.push(() =>
      el.removeEventListener(
        "single-spa-parcel-props",
        onProps as EventListener
      )
    );
  }

  private observe(): void {
    this.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) {
            return;
          }

          if (this.isParcelPlaceholder(node)) {
            this.mount(node);
          }

          node
            .querySelectorAll?.("[data-parcel]")
            .forEach((child) => this.mount(child));
        });

        mutation.removedNodes.forEach((node) => {
          if (!(node instanceof Element)) {
            return;
          }

          if (this.isParcelPlaceholder(node)) {
            void this.unmount(node);
          }

          node
            .querySelectorAll?.("[data-parcel]")
            .forEach((child) => void this.unmount(child));
        });
      }
    });

    this.observer.observe(this.host.nativeElement, {
      childList: true,
      subtree: true,
    });
  }

  private mountExisting(): void {
    this.host.nativeElement
      .querySelectorAll("[data-parcel]")
      .forEach((el) => this.mount(el));
  }

  private isParcelPlaceholder(el: Element): boolean {
    return el.hasAttribute("data-parcel");
  }

  private mount(el: Element): void {
    if (this.mounted.has(el)) {
      return;
    }

    const parcelName = el.getAttribute("data-parcel") || "";
    const parcelConfig = this.parcels?.[parcelName];

    if (!parcelConfig) {
      return;
    }

    const parcelProps = (el as any).__singleSpaParcelProps || {};

    const mounted = mountRootParcel(parcelConfig, {
      domElement: el,
      ...parcelProps,
      parcelName,
    }) as MountedParcel;

    this.mounted.set(el, mounted);
  }

  private async unmount(el: Element): Promise<void> {
    const mounted = this.mounted.get(el);
    if (!mounted) {
      return;
    }

    this.mounted.delete(el);
    await mounted.unmount();
  }
}
