import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, Still, useCurrentFrame} from 'remotion';
import {Caption} from './Caption';
import {loadFonts} from './fonts';
import {Scene} from './Scene';
import {CAPTIONS, COVER_TITLE, DURATION, FPS, H, Lang, SFX, W} from './story';
import {StyleId, THEMES} from './themes';
import {EpisodeCompositions} from './episodes';
import {DraftCompositions} from './episodes/drafts';

loadFonts();

type ClipProps = {style: StyleId; lang: Lang; sound: boolean};

const Captions: React.FC<{style: StyleId; lang: Lang; frame: number; animate?: boolean}> = ({style, lang, frame, animate = true}) => {
  const theme = THEMES[style];
  const c = CAPTIONS[lang].find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const last = c.to >= DURATION;
  return <Caption theme={theme} text={c.text} local={frame - c.from} len={last ? 9999 : c.to - c.from} animate={animate} />;
};

export const TestClip: React.FC<ClipProps> = ({style, lang, sound}) => {
  const frame = useCurrentFrame();
  const theme = THEMES[style];
  return (
    <AbsoluteFill style={{background: theme.sky[1]}}>
      <Scene theme={theme} frame={frame} />
      <Captions style={style} lang={lang} frame={frame} />
      {sound && (
        <>
          <Audio src={staticFile('sfx/music.wav')} volume={0.35} />
          {SFX.map(([at, file, vol], i) => (
            <Sequence key={i} from={at} layout="none">
              <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
            </Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};

// Окремий кадр будь-якого стилю — для порівняння стилів.
export const StyleFrame: React.FC<{style: StyleId; lang: Lang; at: number}> = ({style, lang, at}) => {
  const theme = THEMES[style];
  return (
    <AbsoluteFill style={{background: theme.sky[1]}}>
      <Scene theme={theme} frame={at} />
      <Captions style={style} lang={lang} frame={at} animate={false} />
    </AbsoluteFill>
  );
};

// Обкладинка: фінальна поза + назва.
export const Cover: React.FC<{style: StyleId; lang: Lang}> = ({style, lang}) => {
  const theme = THEMES[style];
  const [title, sub] = COVER_TITLE[lang];
  return (
    <AbsoluteFill style={{background: theme.sky[1]}}>
      <AbsoluteFill style={{transform: 'translateY(250px) scale(1.28)', transformOrigin: '420px 1050px'}}>
        <Scene theme={theme} frame={292} />
      </AbsoluteFill>
      <Caption theme={theme} text={title} local={0} len={9999} animate={false} top={170} size={128} />
      <div style={{position: 'absolute', top: 500, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: theme.text.font,
            fontSize: 60,
            color: theme.text.color,
            background: theme.text.bg,
            border: theme.text.border,
            borderRadius: theme.text.radius,
            boxShadow: theme.text.shadow,
            padding: theme.text.bg === 'transparent' ? 0 : '10px 34px 14px',
            transform: `rotate(${-theme.text.rotate * 1.4}deg)`,
          }}
        >
          {sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="TestClip"
      component={TestClip}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{style: 'paper' as StyleId, lang: 'en' as Lang, sound: true}}
    />
    <Still id="TestCover" component={Cover} width={W} height={H} defaultProps={{style: 'paper' as StyleId, lang: 'en' as Lang}} />
    <EpisodeCompositions />
    <DraftCompositions />
    <Still id="StyleFrame" component={StyleFrame} width={W} height={H} defaultProps={{style: 'pixel' as StyleId, lang: 'en' as Lang, at: 120}} />
  </>
);
