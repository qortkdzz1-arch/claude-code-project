import { Composition, Still } from "remotion";
import { Hook } from "./Hook";
import { Genes9 } from "./genes9/Genes9";
import { Genes9Thumb } from "./genes9/Thumb";
import genes9 from "../public/genes9/timeline.json";
import { Ice } from "./ice/Ice";
import { IceThumb } from "./ice/Thumb";
import ice from "../public/ice/timeline.json";
import { Liberty } from "./liberty/Liberty";
import { LibertyThumb } from "./liberty/Thumb";
import liberty from "../public/liberty/timeline.json";
import { Eiffel } from "./eiffel/Eiffel";
import { EiffelThumb } from "./eiffel/Thumb";
import eiffel from "../public/eiffel/timeline.json";
import { Cheonggye } from "./cheonggye/Cheonggye";
import { Pyramid } from "./pyramid/Pyramid";
import { AirWindow } from "./window/AirWindow";
import { Sway } from "./sway/Sway";
import { Janggyeong } from "./janggyeong/Janggyeong";
import { Cheoma } from "./cheoma/Cheoma";
import { EscalatorShort } from "./escalator/EscalatorShort";
import { EscalatorV2 } from "./escalator/V2";
import { PhoneRice } from "./phonerice/PhoneRice";
import { Elevator } from "./elevator/Elevator";
import { PenCap } from "./pencap/PenCap";
import { Fuel } from "./fuel/Fuel";
import { Sanxia } from "./sanxia/Sanxia";
import { Jeans } from "./jeans/Jeans";
import { Shoe } from "./shoe/Shoe";
import { Hangang } from "./hangang/Hangang";
import { PlaneDoor } from "./planedoor/PlaneDoor";
import { Sea } from "./sea/Sea";
import { FirstLook } from "./firstlook/FirstLook";
import { AgeTaste } from "./agetaste/AgeTaste";
import { CrownShort } from "./crown/Crown";
import { Songdo } from "./songdo/Songdo";
import { Venice } from "./venice/Venice";
import { Top5 } from "./top5/Top5";
import { Life5 } from "./life5/Life5";
import { Superc } from "./superc/Superc";
import { Jongmyo } from "./jongmyo/Jongmyo";
import { Omakase } from "./omakase/Omakase";
import { Sunright } from "./sunright/Sunright";
import { WomenPick } from "./womenpick/WomenPick";
import { WomenPickThumbPro } from "./womenpick/ThumbPro";
import womenpick from "../public/womenpick/timeline.json";
import { SunrightThumbPro } from "./sunright/ThumbPro";
import sunright from "../public/sunright/timeline.json";
import { OmakaseThumbPro } from "./omakase/ThumbPro";
import omakase from "../public/omakase/timeline.json";
import { Ddp, DdpPlate } from "./ddp/Ddp";
import { DdpThumbPro } from "./ddp/ThumbPro";
import ddp from "../public/ddp/timeline.json";
import { JongmyoThumbPro } from "./jongmyo/ThumbPro";
import jongmyo from "../public/jongmyo/timeline.json";
import { SupercThumbPro } from "./superc/ThumbPro";
import superc from "../public/super/timeline.json";
import { Life5ThumbPro } from "./life5/ThumbPro";
import life5 from "../public/life5/timeline.json";
import { Top5ThumbPro } from "./top5/ThumbPro";
import top5 from "../public/top5/timeline.json";
import { VeniceThumbPro } from "./venice/ThumbPro";
import venice from "../public/venice/timeline.json";
import { SongdoThumbPro } from "./songdo/ThumbPro";
import songdo from "../public/songdo/timeline.json";
import { CrownThumbPro } from "./crown/ThumbPro";
import crown from "../public/crown/timeline.json";
import { AgeTasteThumbPro } from "./agetaste/ThumbPro";
import agetaste from "../public/agetaste/timeline.json";
import { FirstLookThumbPro } from "./firstlook/ThumbPro";
import firstlook from "../public/firstlook/timeline.json";
import { SeaThumbPro } from "./sea/ThumbPro";
import sea from "../public/sea/timeline.json";
import { PlaneDoorThumbPro } from "./planedoor/ThumbPro";
import planedoor from "../public/planedoor/timeline.json";
import { HangangThumbPro } from "./hangang/ThumbPro";
import hangang from "../public/hangang/timeline.json";
import { ShoeThumbPro } from "./shoe/ThumbPro";
import shoe from "../public/shoe/timeline.json";
import { JeansThumbPro } from "./jeans/ThumbPro";
import jeans from "../public/jeans/timeline.json";
import { SanxiaThumbPro } from "./sanxia/ThumbPro";
import sanxia from "../public/sanxia/timeline.json";
import { FuelThumbPro } from "./fuel/ThumbPro";
import fuel from "../public/fuel/timeline.json";
import { PenCapThumbPro } from "./pencap/ThumbPro";
import pencap from "../public/pencap/timeline.json";
import { ElevatorThumbPro } from "./elevator/ThumbPro";
import elevator from "../public/elevator/timeline.json";
import { PhoneRiceThumbPro } from "./phonerice/ThumbPro";
import phonerice from "../public/phonerice/timeline.json";
import { EscalatorThumbPro } from "./escalator/ThumbPro";
import escalator from "../public/escalator/timeline.json";
import { CheomaThumb } from "./cheoma/Thumb";
import { CheomaThumbPro } from "./cheoma/ThumbPro";
import cheoma from "../public/cheoma/timeline.json";
import { JanggyeongThumb } from "./janggyeong/Thumb";
import janggyeong from "../public/janggyeong/timeline.json";
import { SwayThumb } from "./sway/Thumb";
import sway from "../public/sway/timeline.json";
import { WindowThumb } from "./window/Thumb";
import airwin from "../public/window/timeline.json";
import { PyramidThumb } from "./pyramid/Thumb";
import pyramid from "../public/pyramid/timeline.json";
import cheonggye from "../public/cheonggye/timeline.json";

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="HookDemo" component={Hook} durationInFrames={192} fps={30} width={1080} height={1920} />
      <Composition id="Genes9" component={Genes9} durationInFrames={genes9.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="Genes9ThumbV" component={Genes9Thumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="Genes9ThumbH" component={Genes9Thumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="Ice" component={Ice} durationInFrames={ice.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="IceThumbV" component={IceThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="IceThumbH" component={IceThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="Liberty" component={Liberty} durationInFrames={liberty.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="LibertyThumbV" component={LibertyThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="LibertyThumbH" component={LibertyThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="Eiffel" component={Eiffel} durationInFrames={eiffel.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="EiffelThumbV" component={EiffelThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="EiffelThumbH" component={EiffelThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="CheomaPro-compare-h" component={CheomaThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="CheomaPro-compare-v" component={CheomaThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CheomaPro-circle-h" component={CheomaThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="CheomaPro-circle-v" component={CheomaThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CheomaPro-number-h" component={CheomaThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="CheomaPro-number-v" component={CheomaThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EscPro-circle-h" component={EscalatorThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="EscPro-circle-v" component={EscalatorThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EscPro-compare-h" component={EscalatorThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="EscPro-compare-v" component={EscalatorThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EscPro-number-h" component={EscalatorThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="EscPro-number-v" component={EscalatorThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PRPro-circle-h" component={PhoneRiceThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PRPro-circle-v" component={PhoneRiceThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PRPro-compare-h" component={PhoneRiceThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PRPro-compare-v" component={PhoneRiceThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PRPro-number-h" component={PhoneRiceThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PRPro-number-v" component={PhoneRiceThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ElPro-circle-h" component={ElevatorThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ElPro-circle-v" component={ElevatorThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ElPro-compare-h" component={ElevatorThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ElPro-compare-v" component={ElevatorThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ElPro-number-h" component={ElevatorThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ElPro-number-v" component={ElevatorThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PCPro-circle-h" component={PenCapThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PCPro-circle-v" component={PenCapThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PCPro-compare-h" component={PenCapThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PCPro-compare-v" component={PenCapThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PCPro-number-h" component={PenCapThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PCPro-number-v" component={PenCapThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FuPro-circle-h" component={FuelThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="FuPro-circle-v" component={FuelThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FuPro-compare-h" component={FuelThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="FuPro-compare-v" component={FuelThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FuPro-number-h" component={FuelThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="FuPro-number-v" component={FuelThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SxPro-circle-h" component={SanxiaThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SxPro-circle-v" component={SanxiaThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SxPro-compare-h" component={SanxiaThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SxPro-compare-v" component={SanxiaThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SxPro-number-h" component={SanxiaThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SxPro-number-v" component={SanxiaThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JnPro-circle-h" component={JeansThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="JnPro-circle-v" component={JeansThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JnPro-compare-h" component={JeansThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="JnPro-compare-v" component={JeansThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JnPro-number-h" component={JeansThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="JnPro-number-v" component={JeansThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ShPro-circle-h" component={ShoeThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ShPro-circle-v" component={ShoeThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ShPro-compare-h" component={ShoeThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ShPro-compare-v" component={ShoeThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ShPro-number-h" component={ShoeThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ShPro-number-v" component={ShoeThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="HgPro-circle-h" component={HangangThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="HgPro-circle-v" component={HangangThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="HgPro-compare-h" component={HangangThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="HgPro-compare-v" component={HangangThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="HgPro-number-h" component={HangangThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="HgPro-number-v" component={HangangThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PdPro-circle-h" component={PlaneDoorThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PdPro-circle-v" component={PlaneDoorThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PdPro-compare-h" component={PlaneDoorThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PdPro-compare-v" component={PlaneDoorThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PdPro-number-h" component={PlaneDoorThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PdPro-number-v" component={PlaneDoorThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SePro-circle-h" component={SeaThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SePro-circle-v" component={SeaThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SePro-compare-h" component={SeaThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SePro-compare-v" component={SeaThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SePro-number-h" component={SeaThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SePro-number-v" component={SeaThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FlPro-circle-h" component={FirstLookThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="FlPro-circle-v" component={FirstLookThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FlPro-compare-h" component={FirstLookThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="FlPro-compare-v" component={FirstLookThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FlPro-number-h" component={FirstLookThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="FlPro-number-v" component={FirstLookThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="AtPro-circle-h" component={AgeTasteThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="AtPro-circle-v" component={AgeTasteThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="AtPro-compare-h" component={AgeTasteThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="AtPro-compare-v" component={AgeTasteThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="AtPro-number-h" component={AgeTasteThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="AtPro-number-v" component={AgeTasteThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CrPro-circle-h" component={CrownThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="CrPro-circle-v" component={CrownThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CrPro-compare-h" component={CrownThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="CrPro-compare-v" component={CrownThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CrPro-number-h" component={CrownThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="CrPro-number-v" component={CrownThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SdPro-circle-h" component={SongdoThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SdPro-circle-v" component={SongdoThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SdPro-compare-h" component={SongdoThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SdPro-compare-v" component={SongdoThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SdPro-number-h" component={SongdoThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SdPro-number-v" component={SongdoThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="VnPro-circle-h" component={VeniceThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="VnPro-circle-v" component={VeniceThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="VnPro-compare-h" component={VeniceThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="VnPro-compare-v" component={VeniceThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="VnPro-number-h" component={VeniceThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="VnPro-number-v" component={VeniceThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="T5Pro-circle-h" component={Top5ThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="T5Pro-circle-v" component={Top5ThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="T5Pro-compare-h" component={Top5ThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="T5Pro-compare-v" component={Top5ThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="T5Pro-number-h" component={Top5ThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="T5Pro-number-v" component={Top5ThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="L5Pro-circle-h" component={Life5ThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="L5Pro-circle-v" component={Life5ThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="L5Pro-compare-h" component={Life5ThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="L5Pro-compare-v" component={Life5ThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="L5Pro-number-h" component={Life5ThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="L5Pro-number-v" component={Life5ThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ScPro-circle-h" component={SupercThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ScPro-circle-v" component={SupercThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ScPro-compare-h" component={SupercThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ScPro-compare-v" component={SupercThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ScPro-number-h" component={SupercThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ScPro-number-v" component={SupercThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JmPro-circle-h" component={JongmyoThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="JmPro-circle-v" component={JongmyoThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JmPro-compare-h" component={JongmyoThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="JmPro-compare-v" component={JongmyoThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JmPro-number-h" component={JongmyoThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="JmPro-number-v" component={JongmyoThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="DdPro-circle-h" component={DdpThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="DdPro-circle-v" component={DdpThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="DdPro-compare-h" component={DdpThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="DdPro-compare-v" component={DdpThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="DdPro-number-h" component={DdpThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="DdPro-number-v" component={DdpThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="DdpPlate" component={DdpPlate} durationInFrames={ddp.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Ddp" component={Ddp} durationInFrames={ddp.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="OmPro-circle-h" component={OmakaseThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="OmPro-circle-v" component={OmakaseThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="OmPro-compare-h" component={OmakaseThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="OmPro-compare-v" component={OmakaseThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="OmPro-number-h" component={OmakaseThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="OmPro-number-v" component={OmakaseThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SrPro-circle-h" component={SunrightThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SrPro-circle-v" component={SunrightThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SrPro-compare-h" component={SunrightThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SrPro-compare-v" component={SunrightThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SrPro-number-h" component={SunrightThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="SrPro-number-v" component={SunrightThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="WpPro-circle-h" component={WomenPickThumbPro} defaultProps={{ variant: "circle" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="WpPro-circle-v" component={WomenPickThumbPro} defaultProps={{ variant: "circle" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="WpPro-compare-h" component={WomenPickThumbPro} defaultProps={{ variant: "compare" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="WpPro-compare-v" component={WomenPickThumbPro} defaultProps={{ variant: "compare" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="WpPro-number-h" component={WomenPickThumbPro} defaultProps={{ variant: "number" as const, o: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="WpPro-number-v" component={WomenPickThumbPro} defaultProps={{ variant: "number" as const, o: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="WomenPick" component={WomenPick} durationInFrames={womenpick.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Sunright" component={Sunright} durationInFrames={sunright.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Omakase" component={Omakase} durationInFrames={omakase.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Jongmyo" component={Jongmyo} durationInFrames={jongmyo.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Superc" component={Superc} durationInFrames={superc.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Life5" component={Life5} durationInFrames={life5.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Top5" component={Top5} durationInFrames={top5.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Venice" component={Venice} durationInFrames={venice.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Songdo" component={Songdo} durationInFrames={songdo.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Crown" component={CrownShort} durationInFrames={crown.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="AgeTaste" component={AgeTaste} durationInFrames={agetaste.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="FirstLook" component={FirstLook} durationInFrames={firstlook.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Sea" component={Sea} durationInFrames={sea.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="PlaneDoor" component={PlaneDoor} durationInFrames={planedoor.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Hangang" component={Hangang} durationInFrames={hangang.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Shoe" component={Shoe} durationInFrames={shoe.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Jeans" component={Jeans} durationInFrames={jeans.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Sanxia" component={Sanxia} durationInFrames={sanxia.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Fuel" component={Fuel} durationInFrames={fuel.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="PenCap" component={PenCap} durationInFrames={pencap.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Elevator" component={Elevator} durationInFrames={elevator.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="PhoneRice" component={PhoneRice} durationInFrames={phonerice.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="EscalatorV2" component={EscalatorV2} durationInFrames={escalator.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Escalator" component={EscalatorShort} durationInFrames={escalator.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Cheoma" component={Cheoma} durationInFrames={cheoma.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="CheomaThumbV" component={CheomaThumb} defaultProps={{ variant: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CheomaThumbH" component={CheomaThumb} defaultProps={{ variant: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Janggyeong" component={Janggyeong} durationInFrames={janggyeong.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="JanggyeongThumbV" component={JanggyeongThumb} defaultProps={{ variant: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JanggyeongThumbH" component={JanggyeongThumb} defaultProps={{ variant: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Sway" component={Sway} durationInFrames={sway.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="SwayThumbV" component={SwayThumb} defaultProps={{ variant: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SwayThumbH" component={SwayThumb} defaultProps={{ variant: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="AirWindow" component={AirWindow} durationInFrames={airwin.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="WindowThumbV" component={WindowThumb} defaultProps={{ variant: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="WindowThumbH" component={WindowThumb} defaultProps={{ variant: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Pyramid" component={Pyramid} durationInFrames={pyramid.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="PyramidThumbV" component={PyramidThumb} defaultProps={{ variant: "v" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PyramidThumbH" component={PyramidThumb} defaultProps={{ variant: "h" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Cheonggye" component={Cheonggye} durationInFrames={cheonggye.durationInFrames} fps={30} width={1080} height={1920} />
    </>
  );
};
