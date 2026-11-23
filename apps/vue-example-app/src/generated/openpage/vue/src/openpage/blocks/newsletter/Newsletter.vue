<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <section class="px-6 @md:px-10 py-16 @md:py-20">
      <div class="max-w-lg mx-auto">
        <div class="reveal-fade-up reveal-d1 text-center mb-8">
          <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
            {{ title || "Stay in the loop" }}
          </h2>
          <template v-if="subtitle">
            <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
          </template>
        </div>
        <form
          class="reveal-fade-up reveal-d2 flex gap-2 max-w-sm mx-auto"
          @submit="
            async (event) => {
              event.preventDefault();
              subscribe();
            }
          "
        >
          <label for="newsletter-email" class="sr-only">Email address</label
          ><input
            id="newsletter-email"
            type="email"
            placeholder="you@example.com"
            class="flex-1 px-4 py-2 rounded-lg border border-border-default bg-bg-2"
            :required="true"
          /><button
            type="submit"
            class="px-5 py-2 rounded-lg bg-green text-black"
          >
            {{ buttonText || "Subscribe" }}
          </button>
        </form>
        <template v-if="socialProof">
          <p class="text-center text-xs text-text-3 mt-3">{{ socialProof }}</p>
        </template>

        <template v-if="subscribed">
          <p
            role="status"
            aria-live="polite"
            class="text-center text-sm text-green mt-3"
          >
            You're subscribed!
          </p>
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "newsletter",

  props: ["title", "subtitle", "buttonText", "socialProof"],

  data() {
    return { subscribed: false };
  },

  methods: {
    subscribe() {
      this.subscribed = true;
    },
  },
});
</script>