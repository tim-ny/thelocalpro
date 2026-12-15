<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-auth' })
await navigateTo('/pro/settings/owner/profile', { replace: true })
</script>
<template><div /></template>
