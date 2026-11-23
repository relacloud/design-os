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
            {{ title || "Get in Touch" }}
          </h2>
          <template v-if="subtitle">
            <p class="text-text-2 text-sm">{{ subtitle }}</p>
          </template>
        </div>
        <form
          class="reveal-fade-up reveal-d2 space-y-4"
          @submit="
            async (event) => {
              event.preventDefault();
              submit();
            }
          "
        >
          <div class="grid grid-cols-1 @sm:grid-cols-2 gap-3">
            <label class="block"
              ><span class="block text-[11.5px] text-text-2 mb-1.5 font-medium"
                >Name</span
              ><input
                type="text"
                placeholder="Your name"
                class="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0"
                :required="true" /></label
            ><label class="block"
              ><span class="block text-[11.5px] text-text-2 mb-1.5 font-medium"
                >Email</span
              ><input
                type="email"
                placeholder="you@example.com"
                class="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0"
                :required="true"
            /></label>
          </div>
          <label class="block"
            ><span class="block text-[11.5px] text-text-2 mb-1.5 font-medium"
              >Message</span
            ><textarea
              placeholder="How can we help?"
              class="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0"
              :required="true"
              :rows="4"
            ></textarea></label
          ><button
            type="submit"
            class="w-full py-3 rounded-lg bg-green text-black text-sm font-semibold"
          >
            Send Message
          </button>
          <template v-if="submitted">
            <p role="status" aria-live="polite" class="text-sm text-green">
              Message sent! We'll be in touch soon.
            </p>
          </template>
        </form>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "contact",

  props: ["title", "subtitle"],

  data() {
    return { submitted: false };
  },

  methods: {
    submit() {
      this.submitted = true;
    },
  },
});
</script>