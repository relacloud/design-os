<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="variant === 'side-by-side'">
      <div class="px-6 py-12 @lg:px-16 @lg:py-16">
        <div
          class="grid grid-cols-1 @lg:grid-cols-2 gap-8 @lg:gap-12 items-center"
        >
          <div :class="imageSide === 'right' ? '@lg:order-2' : ''">
            <template v-if="src">
              <img
                class="w-full h-full object-cover rounded-lg"
                :src="src"
                :alt="alt || ''"
              />
            </template>

            <template v-else>
              <div
                class="bg-gradient-to-br from-bg-3 to-bg-4 flex items-center justify-center w-full h-64 @lg:h-80 rounded-lg"
              >
                <span aria-hidden="true" class="text-text-3 text-2xl">▧</span>
              </div>
            </template>
          </div>
          <div :class="imageSide === 'right' ? '@lg:order-1' : ''">
            <template v-if="title">
              <h2 class="text-2xl font-display font-semibold mb-3">
                {{ title }}
              </h2>
            </template>

            <template v-if="subtitle">
              <p class="text-text-1 leading-relaxed">{{ subtitle }}</p>
            </template>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <template v-if="variant === 'grid'">
        <div class="px-6 py-12 @lg:px-16 @lg:py-16">
          <template v-if="title">
            <h2 class="text-2xl font-display font-semibold mb-6 text-center">
              {{ title }}
            </h2>
          </template>

          <div class="grid grid-cols-2 @lg:grid-cols-4 gap-3">
            <template
              :key="item.src || item.alt || `image-${index}`"
              v-for="(item, index) in images?.slice(0, 4)"
            >
              <div
                :class="`aspect-square rounded-lg overflow-hidden reveal-scale reveal-d${Math.min(
                  index + 2,
                  8
                )}`"
              >
                <template v-if="item.src">
                  <img
                    class="w-full h-full object-cover"
                    :src="item.src"
                    :alt="item.alt || ''"
                  />
                </template>

                <template v-else>
                  <div
                    class="bg-gradient-to-br from-bg-3 to-bg-4 flex items-center justify-center w-full h-full"
                  >
                    <span aria-hidden="true" class="text-text-3 text-2xl"
                      >▧</span
                    >
                  </div>
                </template>
              </div>
            </template>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="reveal-scale reveal-d1 relative">
          <template v-if="src">
            <img
              class="w-full h-64 @lg:h-96 object-cover"
              :src="src"
              :alt="alt || ''"
            />
          </template>

          <template v-else>
            <div
              class="bg-gradient-to-br from-bg-3 to-bg-4 flex items-center justify-center w-full h-64 @lg:h-96"
            >
              <span aria-hidden="true" class="text-text-3 text-2xl">▧</span>
            </div>
          </template>

          <template v-if="title || subtitle">
            <div
              class="absolute inset-0 bg-gradient-to-t from-bg-0/80 to-transparent flex flex-col justify-end p-6 @lg:p-12"
            >
              <template v-if="title">
                <h2 class="text-2xl @lg:text-3xl font-display font-bold mb-2">
                  {{ title }}
                </h2>
              </template>

              <template v-if="subtitle">
                <p class="text-text-1 text-sm @lg:text-base max-w-lg">
                  {{ subtitle }}
                </p>
              </template>
            </div>
          </template>
        </div>
      </template>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "image",

  props: ["variant", "src", "alt", "title", "subtitle", "images", "imageSide"],
});
</script>