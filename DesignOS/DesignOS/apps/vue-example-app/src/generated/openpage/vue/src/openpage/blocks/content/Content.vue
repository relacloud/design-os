<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <section
      :class="
        variant === 'minimal'
          ? 'px-6 py-6'
          : variant === 'split'
          ? 'px-6 @md:px-10 py-16 @md:py-24 flex flex-col @2xl:flex-row gap-10'
          : 'px-6 @md:px-10 py-16 @md:py-20'
      "
    >
      <div class="reveal-fade-up reveal-d1 text-center mb-10">
        <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
          {{ title || headline || "Content" }}
        </h2>
        <template v-if="subtitle">
          <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
        </template>
      </div>
      <div
        :class="
          variant === 'columns'
            ? 'grid grid-cols-1 @lg:grid-cols-2 gap-8'
            : variant === 'highlight'
            ? 'border-l-2 border-green pl-6 bg-green-glow2 py-6 px-4'
            : 'max-w-3xl mx-auto'
        "
      >
        <template
          :key="index"
          v-for="(line, index) in (body || '').split(String.fromCharCode(10))"
        >
          <template v-if="line.startsWith('### ')">
            <h3
              class="text-lg font-semibold font-display mb-2 mt-4"
              :key="`content-${index}`"
            >
              {{ line.slice(4) }}
            </h3>
          </template>

          <template v-else>
            <template v-if="line.startsWith('## ')">
              <h2
                class="text-xl font-semibold font-display mb-3 mt-5"
                :key="`content-${index}`"
              >
                {{ line.slice(3) }}
              </h2>
            </template>

            <template v-else>
              <template v-if="line.startsWith('- ') || line.startsWith('* ')">
                <div
                  class="list-disc list-inside space-y-1 mb-4 text-text-1"
                  :key="`content-${index}`"
                >
                  •
                  <template
                    :key="partIndex"
                    v-for="(part, partIndex) in line.slice(2).split('**')"
                  >
                    <template v-if="partIndex % 2 === 1">
                      <strong
                        class="font-semibold text-text-0"
                        :key="`bold-${index}-${partIndex}`"
                        >{{ part }}</strong
                      >
                    </template>

                    <template v-else>
                      <span :key="`part-${index}-${partIndex}`"
                        ><template
                          :key="pieceIndex"
                          v-for="(piece, pieceIndex) in part.split('*')"
                        >
                          <template v-if="pieceIndex % 2 === 1">
                            <em
                              class="italic"
                              :key="`italic-${index}-${partIndex}-${pieceIndex}`"
                              >{{ piece }}</em
                            >
                          </template>

                          <template v-else>
                            <span
                              :key="`text-${index}-${partIndex}-${pieceIndex}`"
                              >{{ piece }}</span
                            >
                          </template>
                        </template></span
                      >
                    </template>
                  </template>
                </div>
              </template>

              <template v-else>
                <template v-if="line.trim()">
                  <p
                    class="text-text-1 leading-relaxed mb-3"
                    :key="`content-${index}`"
                  >
                    <template
                      :key="partIndex"
                      v-for="(part, partIndex) in line.split('**')"
                    >
                      <template v-if="partIndex % 2 === 1">
                        <strong
                          class="font-semibold text-text-0"
                          :key="`bold-${index}-${partIndex}`"
                          >{{ part }}</strong
                        >
                      </template>

                      <template v-else>
                        <span :key="`part-${index}-${partIndex}`"
                          ><template
                            :key="pieceIndex"
                            v-for="(piece, pieceIndex) in part.split('*')"
                          >
                            <template v-if="pieceIndex % 2 === 1">
                              <em
                                class="italic"
                                :key="`italic-${index}-${partIndex}-${pieceIndex}`"
                                >{{ piece }}</em
                              >
                            </template>

                            <template v-else>
                              <span
                                :key="`text-${index}-${partIndex}-${pieceIndex}`"
                                >{{ piece }}</span
                              >
                            </template>
                          </template></span
                        >
                      </template>
                    </template>
                  </p>
                </template>
              </template>
            </template>
          </template>
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "content",

  props: ["variant", "title", "headline", "subtitle", "body"],
});
</script>