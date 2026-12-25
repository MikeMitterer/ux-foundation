<script setup lang="ts">
/**
 * Bedienbare Vorführung der Zahl in der Tabellenzeile: Bestand, Ziel und
 * Korrektur lassen sich ändern, die Summe der Ziele rechnet mit. Der Schalter
 * darunter sperrt alle Zellen.
 */
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NSwitch } from 'naive-ui'

import { UxInlineNumber } from '@ux/index'

const { t, n } = useI18n()

interface Position {
  symbol: string
  name: string
  units: number
  target: number
  /** Negativ, genauer als angezeigt oder nicht gesetzt — was Hineinklicken nicht ändern darf. */
  correction: number | null
}

const positions = ref<Position[]>([
  { symbol: 'VGWL.DE', name: 'Vanguard FTSE All-World', units: 500, target: 45, correction: -0.12345 },
  { symbol: 'EQQQ.DE', name: 'Invesco Nasdaq-100', units: 50, target: 15, correction: 1.5 },
  { symbol: '4GLD.DE', name: 'Xetra-Gold', units: 100, target: 10, correction: null },
])

const locked = ref(false)

/** Nachkommastellen der Ziele: So genau wird eingegeben, angezeigt und geprüft. */
const TARGET_PRECISION = 1

/**
 * Summe der Ziele — über 100 % ist ungültig und färbt die Zellen.
 *
 * Gerundet auf die Genauigkeit der Eingabe: 30,1 + 34,2 + 35,7 ergibt als
 * Gleitkommazahl etwas mehr als 100, und die Zellen wären rot, obwohl die
 * Zeile darunter „100 %“ zeigt.
 */
const targetSum = computed(() =>
  Number(positions.value.reduce((sum, entry) => sum + entry.target, 0).toFixed(TARGET_PRECISION)),
)

/*
 * `null` kann hier nicht auftreten — Bestand hat keinen Leerwert, Ziel einen
 * zahligen. Die Signatur nimmt es trotzdem entgegen, weil das Ereignis es
 * seit dem Zustand „nicht gesetzt" mitbringt; still auf `0` zu fallen wäre
 * genau der Datenverlust, den die Komponente vermeiden soll.
 */
function setUnits(position: Position, value: number | null): void {
  if (value !== null) position.units = value
}

function setTarget(position: Position, value: number | null): void {
  if (value !== null) position.target = value
}
</script>

<template>
  <table class="grid">
    <thead>
      <tr>
        <th>{{ t('table.symbol') }}</th>
        <th class="grid__num">
          {{ t('own.units') }}
        </th>
        <th class="grid__num">
          {{ t('own.target') }}
        </th>
        <th class="grid__num">
          {{ t('own.correction') }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="position in positions"
        :key="position.symbol"
      >
        <td>
          {{ position.symbol }}
          <span class="grid__name">{{ position.name }}</span>
        </td>
        <td class="grid__num">
          <UxInlineNumber
            :value="position.units"
            :display="n(position.units)"
            :precision="0"
            :min="0"
            :disabled="locked"
            :edit-label="t('own.edit')"
            :clear-label="t('own.clear')"
            @commit="setUnits(position, $event)"
          />
        </td>
        <td class="grid__num">
          <!--
            `empty-value` gesetzt: Beim Ziel bedeutet ein leeres Feld
            tatsächlich null. Beim Bestand darüber nicht — wer dort das Feld
            leert und wegklickt, will seine 500 Stück nicht verlieren.
          -->
          <UxInlineNumber
            :value="position.target"
            :display="`${n(position.target)} %`"
            :precision="TARGET_PRECISION"
            :min="0"
            :max="100"
            :empty-value="0"
            :invalid="targetSum > 100"
            :disabled="locked"
            :edit-label="t('own.edit')"
            :clear-label="t('own.clear')"
            @commit="setTarget(position, $event)"
          />
        </td>
        <td class="grid__num">
          <!-- Ohne `min`: Eine Korrektur darf negativ sein. Leer heißt „nicht gesetzt“. -->
          <UxInlineNumber
            :value="position.correction"
            :display="position.correction === null ? '—' : `${n(position.correction, { maximumFractionDigits: 2 })} %`"
            :precision="2"
            :empty-value="null"
            :disabled="locked"
            :edit-label="t('own.edit')"
            :clear-label="t('own.clear')"
            @commit="position.correction = $event"
          />
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td colspan="2">
          {{ t('own.targetSum') }}
        </td>
        <td
          class="grid__num"
          :class="{ 'grid__num--invalid': targetSum > 100 }"
        >
          {{ n(targetSum) }} %
        </td>
        <td />
      </tr>
    </tfoot>
  </table>
  <!-- Kein <label>: Es beschriftet NSwitch nicht, siehe `ProgressDemo.vue`. -->
  <span class="lock">
    <NSwitch
      v-model:value="locked"
      aria-labelledby="inline-locked-label"
    />
    <span id="inline-locked-label">{{ t('own.inlineLocked') }}</span>
  </span>
</template>

<style scoped lang="scss">
.grid {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    text-align: left;
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid rgb(var(--border-subtle));
  }

  th {
    font-size: var(--font-xs);
    text-transform: uppercase;
    color: rgb(var(--text-muted));
  }

  /* `.grid .grid__num`, nicht nur `.grid__num`: Sonst gewinnt `th, td` oben
     mit `text-align: left`, und Köpfe und Summe stehen links über rechtsbündigen
     Zahlen. */
  & &__num {
    text-align: right;
    font-variant-numeric: tabular-nums;

    &--invalid {
      color: rgb(var(--status-out));
    }
  }

  /* Unter dem Kürzel statt in eigener Spalte: Am Telefon passen sonst die
     Zahlen nicht daneben. */
  &__name {
    display: block;
    font-size: var(--font-xs);
    color: rgb(var(--text-secondary));
  }

  @include below(sm) {
    th,
    td {
      padding-inline: var(--space-1);
    }
  }

  tfoot td {
    border-bottom: none;
    color: rgb(var(--text-secondary));
  }
}

.lock {
  @include schalter;
  margin-top: var(--space-3);
}
</style>
