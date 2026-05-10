<template>
  <UDashboardGroup>
    <UDashboardPanel>
      <UDashboardNavbar title="💰 家計簿アプリ" :toggle="false">
        <template #right>
          <UButton
            v-for="item in navItems"
            :key="item.to"
            :label="item.label"
            :to="item.to"
            :variant="route.path === item.to ? 'solid' : 'soft'"
            size="sm"
          />
        </template>
      </UDashboardNavbar>
      <NuxtPage />
    </UDashboardPanel>
  </UDashboardGroup>
</template>

<script setup lang="ts">
const route = useRoute()
const navItems = [
  { label: 'ダッシュボード', to: '/' },
  { label: '取引入力', to: '/transactions' },
  { label: '設定', to: '/settings' },
]
</script>
