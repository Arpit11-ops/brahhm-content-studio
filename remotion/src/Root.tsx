import {Composition, Folder} from 'remotion';
import {SetupCheck} from './SetupCheck';
import {Reel as HFChamomileReel} from './reels/2026-10-01_healthfields_chamomile-9pm-cup/Reel';
import {Reel as PushtRedBasmatiReel, PUSHT_RED_BASMATI_DURATION} from './reels/2026-10-05_pusht_red-basmati/Reel';
import {Reel as CavemanJowarPistaReel, CAVEMAN_JOWAR_PISTA_DURATION} from './reels/2026-10-05_caveman_jowar-pista/Reel';
import {Reel as BiomartFourMilletsReel, BIOMART_FOUR_MILLETS_DURATION} from './reels/2026-10-07_biomart_four-millets/Reel';
import {Reel as CavemanSinghadaReel, CAVEMAN_SINGHADA_DURATION} from './reels/2026-10-08_caveman_singhada/Reel';
import {Reel as CavemanSinghadaV2, CAVEMAN_SINGHADA_V2_DURATION} from './reels/2026-10-08_caveman_singhada/v2/Reel';
import {Reel as HFTeaHeritageReel, HF_TEA_HERITAGE_DURATION} from './reels/2026-10-09_healthfields_tea-heritage/Reel';
import {Reel as PushtOilsReel, PUSHT_OILS_DURATION} from './reels/2026-10-10_pusht_cold-pressed-oils/Reel';
import {Reel as PushtOilsReelV4} from './reels/2026-10-10_pusht_cold-pressed-oils/ReelV4';
import {VoxReel as PushtOilsVoxReel, PUSHT_OILS_DURATION as PUSHT_OILS_VOX_DURATION} from './reels/2026-10-10_pusht_cold-pressed-oils/VoxReel';
import {Reel as PushtAmaranthReel, AMARANTH_RAJGIRA_DURATION} from './reels/2026-10-12_pusht_amaranth-rajgira/Reel';
import {ReelV2 as PushtAmaranthReelV2, AMARANTH_RAJGIRA_V2_DURATION} from './reels/2026-10-12_pusht_amaranth-rajgira/ReelV2';
import {Reel as GreendipzFlavourWheelReel, GREENDIPZ_FLAVOUR_WHEEL_DURATION} from './reels/2026-10-12_greendipz_flavour-wheel/Reel';
import {Reel as HFPowderCollectionReel, HF_POWDER_COLLECTION_DURATION} from './reels/2026-10-13_healthfields_powder-collection/Reel';
import {Reel as BiomartNavratri5Reel, NAVRATRI_5_DURATION} from './reels/2026-10-16_biomart_navratri-5-essentials/Reel';
import {Reel as GreendipzPaneerMakhaniReel, PANEER_MAKHANI_DURATION} from './reels/2026-10-18_greendipz_paneer-makhani/Reel';
import {Reel as CavemanSheraReel, CAVEMAN_SHERA_DURATION} from './reels/2026-10-20_caveman_shera/Reel';
import {Reel as PushtArharDalReel, ARHAR_DAL_DURATION} from './reels/2026-10-21_pusht_arhar-dal/Reel';
import {Reel as GreendipzBcVsPmReel, BC_VS_PM_DURATION} from './reels/2026-10-23_greendipz_bc-vs-pm/Reel';
import {Reel as BiomartFestivalCartReel, FESTIVAL_CART_DURATION} from './reels/2026-10-24_biomart_festival-cart/Reel';
import {Reel as CavemanWatermelonReel, WATERMELON_DURATION} from './reels/2026-10-26_caveman_watermelon-seeds/Reel';
import {Reel as GreendipzSkipTakeawayReel, SKIP_TAKEAWAY_DURATION} from './reels/2026-10-27_greendipz_skip-the-takeaway/Reel';
import {Reel as BiomartOctoberRestockReel, OCTOBER_RESTOCK_DURATION} from './reels/2026-10-30_biomart_october-restock/Reel';
import {Reel as BiomartOctoberRestockV2, OCTOBER_RESTOCK_V2_DURATION} from './reels/2026-10-30_biomart_october-restock/v2/Reel';
import {HFShilajitReel, HF_SHILAJIT_DURATION} from './reels/2026-10-31_healthfields_shilajit/Reel';
import {AshwagandhaOriginReel, REEL_FRAMES as ASHWA_ORIGIN_DURATION} from './reels/2026-11-13_healthfields_ashwagandha-origin/Reel';
import {GiftingReel as BiomartGiftingCartReel, REEL_FRAMES as GIFTING_CART_DURATION} from './reels/2026-11-05_biomart_gifting-cart/Reel';
import {GreendipzSchezwanReel, REEL_FRAMES as GREENDIPZ_SCHEZWAN_DURATION} from './reels/2026-11-06_greendipz_schezwan-dhanteras/Reel';
import {BiomartLakshmiReel, REEL_FRAMES as BIOMART_LAKSHMI_DURATION} from './reels/2026-11-07_biomart_lakshmi-pantry/Reel';
import {LakshmiFamilyReel, REEL_FRAMES as LAKSHMI_FAMILY_DURATION} from './reels/2026-11-07_biomart_lakshmi-family/Reel';
import {DiwaliTeaReel, REEL_FRAMES as DIWALI_TEA_DURATION} from './reels/2026-11-08_healthfields_diwali-tea-range/Reel';
import {AnnakutReel, REEL_FRAMES as ANNAKUT_DURATION} from './reels/2026-11-10_greendipz_annakut/Reel';
import {Reel as CavemanCoconutLunchboxReel, COCONUT_LUNCHBOX_DURATION} from './reels/2026-11-14_caveman_coconut-lunchbox/Reel';
import {Reel as PushtRajmaCookalongReel, REEL_FRAMES as RAJMA_COOKALONG_DURATION} from './reels/2026-11-16_pusht_rajma-cookalong/Reel';
import {Reel as GreendipzArrabbiataReel, REEL_FRAMES as ARRABBIATA_DURATION} from './reels/2026-11-17_greendipz_arrabbiata-weeknight/Reel';
import {Reel as HealthFieldsShilajitGuardiansReel, REEL_FRAMES as SHILAJIT_GUARDIANS_DURATION} from './reels/2026-11-17_healthfields_shilajit-guardians/Reel';
import {Reel as CavemanMilletEraDropReel, REEL_FRAMES as MILLET_ERA_DROP_DURATION} from './reels/2026-11-19_caveman_millet-era-dropreel/Reel';
import {Reel as HFTulsiVivahReel, REEL_FRAMES as TULSI_VIVAH_DURATION} from './reels/2026-11-21_healthfields_tulsi-vivah-aangan/Reel';
import {Reel as BiomartWedGiftReel, REEL_FRAMES as WEDGIFT_DURATION} from './reels/2026-11-20_biomart_wedding-gifting-hamper/Reel';
import {Reel as PushtColdPressedExplainedReel, REEL_FRAMES as COLD_PRESSED_EXPLAINED_DURATION} from './reels/2026-11-24_pusht_cold-pressed-explained/Reel';
import {Reel as PushtHaldiEveryPotReel, REEL_FRAMES as HALDI_EVERY_POT_DURATION} from './reels/2026-11-27_pusht_haldi-every-pot/Reel';
import {CavemanJeeraReel, JEERA_DURATION} from './reels/2026-11-28_caveman_jeera-motion/Reel';
import {CavemanCoconutReel, COCONUT_DURATION} from './reels/2026-11-29_caveman_coconut-motion/Reel';

// Register every reel here as its own <Composition>, inside the "Reels" folder.
// Each reel's code lives in src/reels/<YYYY-MM-DD>_<brand>_<slug>/ (see skills/remotion-reels/SKILL.md).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Reels">
        <Composition
          id="reel-2026-11-27-pusht-haldi-every-pot"
          component={PushtHaldiEveryPotReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={HALDI_EVERY_POT_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-24-pusht-cold-pressed-explained"
          component={PushtColdPressedExplainedReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={COLD_PRESSED_EXPLAINED_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-19-caveman-millet-era-dropreel"
          component={CavemanMilletEraDropReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={MILLET_ERA_DROP_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-17-healthfields-shilajit-guardians"
          component={HealthFieldsShilajitGuardiansReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={SHILAJIT_GUARDIANS_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-17-greendipz-arrabbiata-weeknight"
          component={GreendipzArrabbiataReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={ARRABBIATA_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-16-pusht-rajma-cookalong"
          component={PushtRajmaCookalongReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={RAJMA_COOKALONG_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-14-caveman-coconut-lunchbox"
          component={CavemanCoconutLunchboxReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={COCONUT_LUNCHBOX_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-10-greendipz-annakut"
          component={AnnakutReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={ANNAKUT_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-08-healthfields-diwali-tea-range"
          component={DiwaliTeaReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={DIWALI_TEA_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-07-biomart-lakshmi-family"
          component={LakshmiFamilyReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={LAKSHMI_FAMILY_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-07-biomart-lakshmi-pantry"
          component={BiomartLakshmiReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={BIOMART_LAKSHMI_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-06-greendipz-schezwan-dhanteras"
          component={GreendipzSchezwanReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={GREENDIPZ_SCHEZWAN_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-05-biomart-gifting-cart"
          component={BiomartGiftingCartReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={GIFTING_CART_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-30-biomart-october-restock-v2"
          component={BiomartOctoberRestockV2}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={OCTOBER_RESTOCK_V2_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-30-biomart-october-restock"
          component={BiomartOctoberRestockReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={OCTOBER_RESTOCK_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-27-greendipz-skip-the-takeaway"
          component={GreendipzSkipTakeawayReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={SKIP_TAKEAWAY_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-26-caveman-watermelon-seeds"
          component={CavemanWatermelonReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={WATERMELON_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-24-biomart-festival-cart"
          component={BiomartFestivalCartReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={FESTIVAL_CART_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-23-greendipz-bc-vs-pm"
          component={GreendipzBcVsPmReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={BC_VS_PM_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-21-pusht-arhar-dal"
          component={PushtArharDalReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={ARHAR_DAL_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-20-caveman-shera"
          component={CavemanSheraReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={CAVEMAN_SHERA_DURATION}
        />
        <Composition
          id="reel-2026-10-01-healthfields-chamomile-9pm-cup"
          component={HFChamomileReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={738}
        />
        <Composition
          id="reel-2026-10-05-pusht-red-basmati"
          component={PushtRedBasmatiReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={PUSHT_RED_BASMATI_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-05-caveman-jowar-pista"
          component={CavemanJowarPistaReel}
          width={1080}
          height={1350}
          fps={30}
          durationInFrames={CAVEMAN_JOWAR_PISTA_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-07-biomart-four-millets"
          component={BiomartFourMilletsReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={BIOMART_FOUR_MILLETS_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-08-caveman-singhada"
          component={CavemanSinghadaReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={CAVEMAN_SINGHADA_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-08-caveman-singhada-v2"
          component={CavemanSinghadaV2}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={CAVEMAN_SINGHADA_V2_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-09-healthfields-tea-heritage"
          component={HFTeaHeritageReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={HF_TEA_HERITAGE_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-10-pusht-cold-pressed-oils"
          component={PushtOilsReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={PUSHT_OILS_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-10-pusht-cold-pressed-oils-v4"
          component={PushtOilsReelV4}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={PUSHT_OILS_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-10-pusht-cold-pressed-oils-vox-v5"
          component={PushtOilsVoxReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={PUSHT_OILS_VOX_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-12-pusht-amaranth-rajgira"
          component={PushtAmaranthReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={AMARANTH_RAJGIRA_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-12-pusht-amaranth-rajgira-v2"
          component={PushtAmaranthReelV2}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={AMARANTH_RAJGIRA_V2_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-12-greendipz-flavour-wheel"
          component={GreendipzFlavourWheelReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={GREENDIPZ_FLAVOUR_WHEEL_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-13-healthfields-powder-collection"
          component={HFPowderCollectionReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={HF_POWDER_COLLECTION_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-16-biomart-navratri-5-essentials"
          component={BiomartNavratri5Reel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={NAVRATRI_5_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-18-greendipz-paneer-makhani"
          component={GreendipzPaneerMakhaniReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={PANEER_MAKHANI_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-10-31-healthfields-shilajit"
          component={HFShilajitReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={HF_SHILAJIT_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-13-healthfields-ashwagandha-origin"
          component={AshwagandhaOriginReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={ASHWA_ORIGIN_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-21-healthfields-tulsi-vivah"
          component={HFTulsiVivahReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={TULSI_VIVAH_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-20-biomart-wedding-gifting-hamper"
          component={BiomartWedGiftReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={WEDGIFT_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-28-caveman-jeera-motion"
          component={CavemanJeeraReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={JEERA_DURATION}
          defaultProps={{}}
        />
        <Composition
          id="reel-2026-11-29-caveman-coconut-motion"
          component={CavemanCoconutReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={COCONUT_DURATION}
          defaultProps={{}}
        />
      </Folder>
      <Folder name="Utilities">
        <Composition id="SetupCheck" component={SetupCheck} width={1080} height={1920} fps={30} durationInFrames={90} />
      </Folder>
    </>
  );
};


