<template>
  <UDashboardGroup class="app-shell min-h-screen !static !inset-auto !h-auto !overflow-visible">
    <UDashboardPanel class="app-panel mx-auto min-h-screen !h-auto !flex-none w-full max-w-7xl border-x border-slate-200/70 bg-white/90 shadow-2xl shadow-slate-200/60 backdrop-blur">
      <UDashboardNavbar :toggle="false" class="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <template #title>
          <NuxtLink to="/" class="flex items-center gap-3">
            <span class="grid size-9 place-items-center rounded-lg bg-slate-950 text-white shadow-sm">
              <UIcon name="i-heroicons-banknotes" class="size-5" />
            </span>
            <span class="leading-tight">
              <span class="block text-base font-semibold text-slate-950">Money Studio</span>
              <span class="block text-xs font-medium text-slate-500">家計と目標のコントロールパネル</span>
            </span>
          </NuxtLink>
        </template>
        <template #right>
          <div class="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <UButton
              v-for="item in navItems"
              :key="item.to"
              :icon="item.icon"
              :label="item.label"
              :to="item.to"
              :variant="route.path === item.to ? 'solid' : 'ghost'"
              :color="route.path === item.to ? 'neutral' : 'neutral'"
              size="sm"
              class="nav-button"
            />
          </div>
        </template>
      </UDashboardNavbar>
      <main class="app-main min-h-[calc(100vh-64px)]">
        <NuxtPage />
      </main>
    </UDashboardPanel>
  </UDashboardGroup>
</template>

<script setup lang="ts">
const route = useRoute()
const navItems = [
  { label: 'ダッシュボード', to: '/', icon: 'i-heroicons-chart-pie' },
  { label: '取引', to: '/transactions', icon: 'i-heroicons-arrows-right-left' },
  { label: '設定', to: '/settings', icon: 'i-heroicons-adjustments-horizontal' },
]
</script>
