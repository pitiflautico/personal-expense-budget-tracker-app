import mobileAds, {
  BannerAd,
  BannerAdSize,
  TestIds,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';

// Test IDs for development
const AD_UNIT_IDS = {
  BANNER: __DEV__ ? TestIds.BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyy',
  INTERSTITIAL: __DEV__ ? TestIds.INTERSTITIAL : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyy',
  REWARDED: __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyy',
};

class AdsManager {
  private interstitialAd: InterstitialAd | null = null;
  private rewardedAd: RewardedAd | null = null;
  private interstitialLoaded = false;
  private rewardedLoaded = false;

  async initialize(): Promise<void> {
    try {
      await mobileAds().initialize();
      this.loadInterstitialAd();
      this.loadRewardedAd();
    } catch (error) {
      console.error('Error initializing ads:', error);
    }
  }

  // Banner Ads
  getBannerAdUnitId(): string {
    return AD_UNIT_IDS.BANNER;
  }

  // Interstitial Ads
  private loadInterstitialAd(): void {
    this.interstitialAd = InterstitialAd.createForAdRequest(AD_UNIT_IDS.INTERSTITIAL);

    this.interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
      this.interstitialLoaded = true;
    });

    this.interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
      this.interstitialLoaded = false;
      // Reload ad for next time
      this.loadInterstitialAd();
    });

    this.interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
      console.error('Interstitial ad error:', error);
      this.interstitialLoaded = false;
    });

    this.interstitialAd.load();
  }

  async showInterstitialAd(): Promise<boolean> {
    if (this.interstitialLoaded && this.interstitialAd) {
      try {
        await this.interstitialAd.show();
        return true;
      } catch (error) {
        console.error('Error showing interstitial ad:', error);
        return false;
      }
    }
    return false;
  }

  // Rewarded Ads
  private loadRewardedAd(): void {
    this.rewardedAd = RewardedAd.createForAdRequest(AD_UNIT_IDS.REWARDED);

    this.rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
      this.rewardedLoaded = true;
    });

    this.rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
      console.log('User earned reward:', reward);
    });

    this.rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
      this.rewardedLoaded = false;
      // Reload ad for next time
      this.loadRewardedAd();
    });

    this.rewardedAd.addAdEventListener(AdEventType.ERROR, (error) => {
      console.error('Rewarded ad error:', error);
      this.rewardedLoaded = false;
    });

    this.rewardedAd.load();
  }

  async showRewardedAd(): Promise<{ watched: boolean; rewarded: boolean }> {
    return new Promise((resolve) => {
      if (!this.rewardedLoaded || !this.rewardedAd) {
        resolve({ watched: false, rewarded: false });
        return;
      }

      let rewarded = false;

      const earnedListener = this.rewardedAd.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        () => {
          rewarded = true;
        }
      );

      const closedListener = this.rewardedAd.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          earnedListener();
          closedListener();
          resolve({ watched: true, rewarded });
        }
      );

      this.rewardedAd.show().catch((error) => {
        console.error('Error showing rewarded ad:', error);
        earnedListener();
        closedListener();
        resolve({ watched: false, rewarded: false });
      });
    });
  }

  isInterstitialReady(): boolean {
    return this.interstitialLoaded;
  }

  isRewardedAdReady(): boolean {
    return this.rewardedLoaded;
  }
}

export default new AdsManager();
