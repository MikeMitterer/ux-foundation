<script setup lang="ts">
/**
 * Bedienbare Vorführung der Zahl in der Tabellenzeile: Bestand und Ziel lassen
 * sich ändern, die Summe der Ziele rechnet mit.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { UxInlineNumber } from '@ux/index'

const { t, n } = useI18n()

interface Position {
  symbol: string
  name: string
  units: number
  target: number
}

const positions = ref<Position[]>([
  { symbol: 'VGWL.DE', name: 'Vanguard FTSE All-World', units: 500, target: 45 },
  { symbol: 'EQQQ.DE', name: 'Invesco Nasdaq-100', units: 50, target: 15 },
  { symbol: '4GLD.DE', name: 'Xetra-Gold', units: 100, target: 10 },
])

/** Summe der Ziele — über 100 % ist ungültig und färbt die Zellen. */
const targetSum = ref(70)

function recalcSum(): void {
  targetSum.value = positions.value.reduce((sum, entry) => sum + entry.target, 0)
}

/*
 * `null` kann hier nicht auftreten — beide Spalten geben einen zahligen
 * Leerwert vor. Die Signatur nimmt es trotzdem entgegen, weil das Ereignis es
 * seit dem Zustand „nicht gesetzt" mitbringt; still auf `0` zu fallen wäre
 * genau der Datenverlust, den die Komponente vermeiden soll.
 */
function setUnits(position: Position, value: number | null): void {
  if (value !== null) position.units = value
}

function setTarget(position: Position, value: number | null): void {
  if (value === null) return
  position.target = value
  recalcSum()
}
</script>

<template>
  <table class="grid">
    <thead>
      <tr>
        <th>{{ t('table.symbol') }}</th>
        <th>{{ t('table.name') }}</th>
        <th class="grid__num">
          {{ t('own.units') }}
        </th>
        <th class="grid__num">
          {{ t('own.target') }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="position in positions"
        :key="position.symbol"
      >
        <td>{{ position.symbol }}</td>
        <td class="grid__muted">
          {{ position.name }}
        </td>
        <td class="grid__num">
          <UxInlineNumber
            :value="position.units"
            :display="n(position.units)"
            :precision="0"
            :min="0"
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
            :precision="1"
            :min="0"
            :max="100"
            :empty-value="0"
            :invalid="targetSum > 100"
            :edit-label="t('own.edit')"
            :clear-label="t('own.clear')"
            @commit="setTarget(position, $event)"
          />
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3">
          {{ t('own.targetSum') }}
        </td>
        <td
          class="grid__num"
          :class="{ 'grid__num--invalid': targetSum > 100 }"
        >
          {{ n(targetSum) }} %
        </td>
      </tr>
    </tfoot>
  </table>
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

  &__muted {
    color: rgb(var(--text-secondary));
  }

  tfoot td {
    border-bottom: none;
    color: rgb(var(--text-secondary));
  }
}
</style>
