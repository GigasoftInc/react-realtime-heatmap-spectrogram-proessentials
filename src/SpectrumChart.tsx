import type { Ref } from 'react';
import { Pesgo, type PesgoChart, type PesgoEnums } from 'proessentials-react';
import { BACKGROUND, BLUE, GRID, TEXT, YELLOW } from './colors';
import type { Settings } from './settings';
import type { Stream } from './stream';

interface Props {
  chart: Ref<PesgoChart>;
  stream: Stream;
  settings: Settings;
}

/** The levels of the present moment, and the peaks of the last seconds. */
export function SpectrumChart({ chart, stream, settings }: Props) {
  const { quietest, loudest, logarithmic } = settings;

  function show(Pesgo1: PesgoChart, E: PesgoEnums) {
    const { rows, frequencies } = stream;
    Pesgo1.PeData.Points = rows;
    Pesgo1.PeData.X.CopyFrom([...frequencies, ...frequencies], 2, rows);
    Pesgo1.PeGrid.Configure.XAxisScaleControl = logarithmic ? E.ScaleControl.Log : E.ScaleControl.Normal;
    Pesgo1.PeGrid.Configure.ManualMinX = frequencies[0];
    Pesgo1.PeGrid.Configure.ManualMaxX = frequencies[rows - 1];
    Pesgo1.PeGrid.Configure.ManualMinY = quietest;
    Pesgo1.PeGrid.Configure.ManualMaxY = loudest;
    const levels = stream.column(stream.newest());
    showLevels(Pesgo1, levels, levels);
  }

  return (
    <Pesgo
      ref={chart}
      className="chart"
      deps={[stream, quietest, loudest, logarithmic]}
      onInit={(Pesgo1, E) => {
        initialize(Pesgo1, E);
        show(Pesgo1, E);
      }}
      onUpdate={show}
    />
  );
}

function initialize(Pesgo1: PesgoChart, E: PesgoEnums) {
  Pesgo1.PeData.Subsets = 2;
  Pesgo1.PePlot.Method = E.SGraphPlottingMethod.Area;
  Pesgo1.PePlot.MethodII = E.SGraphPlottingMethodII.Line;
  Pesgo1.PePlot.ComparisonSubsets = 1;
  Pesgo1.PeColor.SubsetColors[0] = BLUE;
  Pesgo1.PeColor.SubsetColors[1] = YELLOW;
  Pesgo1.PeString.SubsetLabels[0] = 'Now';
  Pesgo1.PeString.SubsetLabels[1] = 'Peaks';

  Pesgo1.PeString.MainTitle = '';
  Pesgo1.PeString.SubTitle = '';
  Pesgo1.PeString.XAxisLabel = 'Hz';
  Pesgo1.PeString.YAxisLabel = 'dB';
  Pesgo1.PeColor.BitmapGradientMode = false;
  Pesgo1.PeColor.QuickStyle = E.QuickStyle.DarkNoBorder;
  Pesgo1.PeColor.Desk = BACKGROUND;
  Pesgo1.PeColor.GraphBackground = BACKGROUND;
  Pesgo1.PeColor.GraphForeground = GRID;
  Pesgo1.PeColor.Text = TEXT;
  Pesgo1.PeFont.Fixed = true;
  Pesgo1.PeFont.FontSize = E.FontSize.Medium;
  Pesgo1.PeLegend.Style = E.LegendStyle.OneLineInsideAxis;
  Pesgo1.PePlot.DataShadows = E.DataShadows.None;
  Pesgo1.PePlot.SubsetLineTypes[1] = E.LineType.ThinSolid;
  // All levels are negative, the area starts at the bottom.
  Pesgo1.PePlot.Option.NegativeFromXAxis = false;
  Pesgo1.PeGrid.Style = E.GridStyle.Dot;
  Pesgo1.PeGrid.Option.LogScaleExpLabels = false;
  Pesgo1.PeGrid.Configure.ManualScaleControlX = E.ManualScaleControl.MinMax;
  Pesgo1.PeGrid.Configure.ManualScaleControlY = E.ManualScaleControl.MinMax;
  Pesgo1.PeUserInterface.Allow.FocalRect = false;
  Pesgo1.PeUserInterface.Menu.PlotMethod = E.MenuControl.Hide;
  Pesgo1.PeUserInterface.Menu.DataShadow = E.MenuControl.Hide;
  Pesgo1.PeUserInterface.Menu.MarkDataPoints = E.MenuControl.Hide;
  Pesgo1.PeConfigure.PrepareImages = true;
  Pesgo1.PeConfigure.CacheBmp = true;
}

export function showLevels(Pesgo1: PesgoChart, levels: Float32Array, peaks: Float32Array) {
  Pesgo1.PeData.Y.CopyFrom([...levels, ...peaks], 2, levels.length);
  Pesgo1.PeFunction.ReinitializeResetImage();
}
