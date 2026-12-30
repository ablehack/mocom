<script setup>
import SiteHeader from './components/SiteHeader.vue';
import HeroSection from './components/HeroSection.vue';
import ProtocolSection from './components/ProtocolSection.vue';
import FeatureSection from './components/FeatureSection.vue';
import CompareSection from './components/CompareSection.vue';
import DownloadSection from './components/DownloadSection.vue';
import SiteFooter from './components/SiteFooter.vue';
</script>

<template>
  <SiteHeader />
  <main>
    <HeroSection />
    <ProtocolSection />
    <FeatureSection />
    <CompareSection />
    <DownloadSection />
  </main>
  <SiteFooter />
</template>
