<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue';
import CoolClock from '@/common/scripts/coolclock-more-skins';
import WorldClocks from '@/common/scripts/world-clocks';
import IanaLocale from '@/common/scripts/locale/iana-locale';
import { toShortDateString, toLocaleShortTimeString } from '@/common/scripts/time-utils';
import { getDigitalClockFontOption } from '@/common/scripts/digital-clock-fonts';
import { findTimeZoneEntry } from '@/common/scripts/time-zones';
import { isDaytime } from '@/common/scripts/sun-position';
import TimeZonePicker from './TimeZonePicker.vue';

const props = defineProps<{
  locale: IanaLocale;
  radius: number;
  skin: string;
  showAnalogClock: boolean;
  showSecondHand: boolean;
  showDigitalClock: boolean;
  useDigitalClock24h: boolean;
  showDigitalClockSeconds: boolean;
  showDate: boolean;
  digitalClockFontSize: number;
  digitalClockFont: string;
  digitalClockFontBold: boolean;
  editMode: boolean;
  showDayNight: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:label', label: string): void;
  (e: 'update:zoneId', zoneId: string): void;
  (e: 'remove'): void;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const coolClock = ref<CoolClock | null>(null);
const digitalTimeStr = ref('');
const dateStr = ref('');
const isEditingLabel = ref(false);
const editLabelValue = ref(props.locale.label);
const labelInputRef = ref<HTMLInputElement | null>(null);
const digitalClockFontFamily = computed(
  () => getDigitalClockFontOption(props.digitalClockFont).fontFamily,
);
const digitalClockFontWeight = computed(() => (props.digitalClockFontBold ? 'bold' : 'normal'));
const isDaytimeNow = ref(true);

let timerId: ReturnType<typeof setInterval> | null = null;

function resolveIsDaytime(now: Date): boolean {
  const entry = findTimeZoneEntry(props.locale.zoneId);
  if (entry && entry.latitude !== undefined && entry.longitude !== undefined) {
    return isDaytime(now, entry.latitude, entry.longitude);
  }
  const localHour = props.locale.currentTime(now).getHours();
  return localHour >= 6 && localHour < 18;
}

const updateTime = () => {
  const now = new Date();
  const lt = props.locale.currentTime(now);
  isDaytimeNow.value = resolveIsDaytime(now);
  if (coolClock.value) {
    coolClock.value.setOffset(props.locale.currentOffsetHours(now));
    coolClock.value.setDayNight(props.showDayNight ? (isDaytimeNow.value ? 'day' : 'night') : null);
  }
  digitalTimeStr.value = toLocaleShortTimeString(
    lt,
    props.showDigitalClockSeconds,
    props.useDigitalClock24h,
  );
  dateStr.value = toShortDateString(lt);
};

onMounted(() => {
  if (canvasRef.value) {
    const canvasId = `clock_${Math.random().toString(36).substring(2)}`;
    canvasRef.value.id = canvasId;
    coolClock.value = new CoolClock({
      canvasId: canvasId,
      displayRadius: props.radius,
      skin: props.skin,
      gmtOffset: props.locale.currentOffsetHours(),
      showSecondHand: props.showSecondHand,
      showDigital: false,
    });
  }
  updateTime();
  timerId = setInterval(() => {
    updateTime();
  }, 1000);
});

onUnmounted(() => {
  if (timerId) {
    clearInterval(timerId);
  }
});

watch(
  () => props.radius,
  (newRadius) => {
    if (coolClock.value) {
      coolClock.value.setRadius(newRadius);
      coolClock.value.refreshDisplay();
      coolClock.value.tick();
    }
  },
);

watch(
  () => props.skin,
  (newSkin) => {
    if (coolClock.value) {
      coolClock.value.setSkin(newSkin);
      coolClock.value.refreshDisplay();
    }
  },
);

watch(
  () => props.showSecondHand,
  (newVal) => {
    if (coolClock.value) {
      coolClock.value.setSecondHand(newVal);
      coolClock.value.refreshDisplay();
      coolClock.value.tick();
    }
  },
);

watch(
  () => props.showDayNight,
  () => {
    if (coolClock.value) {
      coolClock.value.setDayNight(props.showDayNight ? (isDaytimeNow.value ? 'day' : 'night') : null);
      coolClock.value.refreshDisplay();
    }
  },
);

watch(
  () => props.locale.zoneId,
  () => {
    if (coolClock.value) {
      coolClock.value.setOffset(props.locale.currentOffsetHours());
      coolClock.value.refreshDisplay();
    }
    updateTime();
  },
);

const startEditLabel = () => {
  if (props.editMode) {
    isEditingLabel.value = true;
    editLabelValue.value = props.locale.label;
    setTimeout(() => {
      if (labelInputRef.value) {
        labelInputRef.value.focus();
      }
    }, 0);
  }
};

const submitLabel = () => {
  isEditingLabel.value = false;
  emit('update:label', editLabelValue.value);
};

const cancelEditLabel = () => {
  isEditingLabel.value = false;
};

const updateZoneId = (zoneId: string) => {
  emit('update:zoneId', zoneId);
};
</script>

<template>
  <li
    class="clock"
    :class="{ 'is-edit-mode': editMode }"
    :title="`${locale.label} ${digitalTimeStr}`"
    :style="{ width: radius * 2 + 'px' }"
  >
    <span v-if="!isEditingLabel" class="label" @click="startEditLabel">{{ locale.label }}</span>
    <input
      v-else
      ref="labelInputRef"
      v-model="editLabelValue"
      type="text"
      class="label-input"
      @keydown.enter="submitLabel"
      @keydown.esc="cancelEditLabel"
      @blur="submitLabel"
    />
    <span v-if="showDayNight" class="day-night-icon" aria-hidden="true">{{
      isDaytimeNow ? '☀️' : '🌙'
    }}</span>

    <canvas v-show="showAnalogClock" ref="canvasRef" class="analog-clock"></canvas>

    <span
      v-show="showDigitalClock"
      class="digital-clock"
      :style="{
        fontSize: digitalClockFontSize + 'px',
        fontFamily: digitalClockFontFamily,
        fontWeight: digitalClockFontWeight,
      }"
      >{{ digitalTimeStr }}</span
    >
    <span
      v-show="showDate"
      class="date"
      :style="{
        fontSize: digitalClockFontSize + 'px',
        fontFamily: digitalClockFontFamily,
        fontWeight: digitalClockFontWeight,
      }"
      >{{ dateStr }}</span
    >

    <div v-if="editMode" class="edit-controls">
      <TimeZonePicker :model-value="locale.zoneId" @update:model-value="updateZoneId" />
      <button class="btn btn-danger remove-button" @click.prevent="$emit('remove')">
        {{ WorldClocks.msg('REMOVE_CLOCK_LABEL') }}
      </button>
    </div>
  </li>
</template>

<style scoped lang="scss">
@use '@/common/styles/variables' as *;
@use '@/common/styles/mixins' as *;
@use '@/common/styles/common';

@font-face {
  font-family: 'Days One';
  src: url('@/common/fonts/DaysOne.woff2') format('woff2');
}
@font-face {
  font-family: 'Inter';
  src: url('@/common/fonts/Inter.woff2') format('woff2');
  font-weight: normal;
}
@font-face {
  font-family: 'Inter';
  src: url('@/common/fonts/Inter-Bold.woff2') format('woff2');
  font-weight: bold;
}
@font-face {
  font-family: 'Rajdhani';
  src: url('@/common/fonts/Rajdhani.woff2') format('woff2');
  font-weight: normal;
}
@font-face {
  font-family: 'Rajdhani';
  src: url('@/common/fonts/Rajdhani-Bold.woff2') format('woff2');
  font-weight: bold;
}
@font-face {
  font-family: 'Oxanium';
  src: url('@/common/fonts/Oxanium.woff2') format('woff2');
  font-weight: normal;
}
@font-face {
  font-family: 'Oxanium';
  src: url('@/common/fonts/Oxanium-Bold.woff2') format('woff2');
  font-weight: bold;
}
@font-face {
  font-family: 'Chakra Petch';
  src: url('@/common/fonts/ChakraPetch.woff2') format('woff2');
  font-weight: normal;
}
@font-face {
  font-family: 'Chakra Petch';
  src: url('@/common/fonts/ChakraPetch-Bold.woff2') format('woff2');
  font-weight: bold;
}
@font-face {
  font-family: 'Orbitron';
  src: url('@/common/fonts/Orbitron.woff2') format('woff2');
  font-weight: normal;
}
@font-face {
  font-family: 'Orbitron';
  src: url('@/common/fonts/Orbitron-Bold.woff2') format('woff2');
  font-weight: bold;
}
@font-face {
  font-family: 'DSEG7 Modern';
  src: url('@/common/fonts/DSEG7Modern-Regular.woff2') format('woff2');
  font-weight: normal;
}
@font-face {
  font-family: 'DSEG7 Modern';
  src: url('@/common/fonts/DSEG7Modern-Bold.woff2') format('woff2');
  font-weight: bold;
}

.clock {
  position: relative;
  display: inline-block;
  margin: $spacing-tiny;

  &.is-edit-mode {
    cursor: grab;
  }

  span {
    display: block;
    text-align: center;
    height: 1.1em;
    line-height: 1.1em;
  }

  select {
    line-height: 1em;
    font-size: 0.7em;
    padding: 0;
    width: 100%;
    margin: 2px;
  }
}

.label,
input[type='text'].label-input {
  overflow: hidden;
  margin-bottom: 2px;
}
.is-edit-mode .label,
input[type='text'].label-input {
  font-size: 1em;
  padding: 3px;
  margin: 0 2px;
  text-align: center;
  width: 100%;
}
.label {
  text-overflow: ellipsis;
  .is-edit-mode & {
    cursor: pointer;
    border: 1px solid $color-border;
    @include border-radius(3px);
  }
}
.day-night-icon {
  display: inline-block;
  font-size: 0.9em;
  line-height: 1;
  margin: 0 0 2px;
}
input[type='text'].label-input {
  border: 0;
  outline: 0;
  box-shadow: none;
  &:focus {
    border: 0;
    outline: 0;
    box-shadow: none;
  }
}

.analog-clock {
  padding-right: 2px;
}

.digital-clock,
.date {
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
}
.digital-clock {
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}

.remove-button {
  width: 100%;
}

.edit-controls {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
</style>
