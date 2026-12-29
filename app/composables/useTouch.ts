import type { InjectionKey } from 'vue'

const TOUCH: InjectionKey<Readonly<Ref<boolean>>> = Symbol('touch')

export function provideTouch(isTouch: Readonly<Ref<boolean>>): void {
  provide(TOUCH, isTouch)
}

export function useTouch(): Readonly<Ref<boolean>> {
  return inject(TOUCH, () => ref(false), true)
}
