<template>
  <!--
    親要素いっぱいに広がる枠の中に、中身（PDF）の縦横比を保ったまま最大サイズで収める。
    中身は絶対配置にしているので、中身の大きさが枠（＝親要素）の大きさに影響しない。
    これにより「枠のサイズ → 中身のサイズ → 枠のサイズ…」の循環が起きず、画面が揺れない。
  -->
  <div ref="container" class="content-container">
    <div ref="slot" class="slot-container" :style="slotStyle">
      <slot />
    </div>
  </div>
</template>

<script>

export default {

  data: function() {
    return {
      containerWidth: 0,
      containerHeight: 0,
      // 中身の縦横比（幅 / 高さ）。PDF が表示されるまでは仮の値
      contentAspect: 16 / 9,
    }
  },

  mounted: function() {

    // 枠のサイズを監視する（枠のサイズは親要素だけで決まり、中身には左右されない）
    this.containerObserver = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      this.containerWidth = rect.width;
      this.containerHeight = rect.height;
    });
    this.containerObserver.observe(this.$refs.container);

    // 中身（PDF）の縦横比を監視する
    // PDF は読み込み後に本来の縦横比になるので、その変化を拾う
    const contentEl = this.$refs.slot.firstElementChild;
    if (contentEl) {
      this.contentObserver = new ResizeObserver((entries) => {
        const rect = entries[0].contentRect;
        if (rect.width === 0 || rect.height === 0) {
          return;
        }
        const aspect = rect.width / rect.height;

        // 丸め誤差程度（1%未満）の変化は無視する
        if (Math.abs(aspect - this.contentAspect) / this.contentAspect < 0.01) {
          return;
        }
        this.contentAspect = aspect;
      });
      this.contentObserver.observe(contentEl);
    }
  },

  beforeDestroy: function() {
    // 画面が消えた後に監視が動かないよう解除する
    if (this.containerObserver) {
      this.containerObserver.disconnect();
    }
    if (this.contentObserver) {
      this.contentObserver.disconnect();
    }
  },

  computed : {
    slotStyle: function() {
      if (this.containerWidth === 0 || this.containerHeight === 0) {
        return {};
      }

      let width = this.containerWidth;
      let height = this.containerHeight;

      if (width / height > this.contentAspect) {
        // 枠の方が横長：高さに合わせる
        width = height * this.contentAspect;
      } else {
        // 枠の方が縦長：幅に合わせる
        height = width / this.contentAspect;
      }

      return {
        width: Math.floor(width) + 'px',
        height: Math.floor(height) + 'px',
      };
    },
  }
}
</script>

<style scoped>
  .content-container {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .slot-container {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
</style>
