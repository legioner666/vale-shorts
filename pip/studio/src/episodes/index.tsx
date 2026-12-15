// Реєстр серій: композиція відео + обкладинка для кожної.
import React from 'react';
import {Composition} from 'remotion';
import {CoverCtx, Frame} from '../lib/kit';
import {THEMES} from '../themes';
import {COVER001, EP001, Ep001Kite} from './Ep001Kite';
import {COVER002, EP002, Ep002Snowman} from './Ep002Snowman';
import {COVER003, EP003, Ep003Balloon} from './Ep003Balloon';
import {COVER004, EP004, Ep004Seed} from './Ep004Seed';
import {COVER005, EP005, Ep005Puddle} from './Ep005Puddle';
import {COVER006, EP006, Ep006NightLight} from './Ep006NightLight';
import {COVER007, EP007, Ep007Cake} from './Ep007Cake';
import {COVER008, EP008, Ep008Rainbow} from './Ep008Rainbow';
import {COVER009, EP009, Ep009Shadow} from './Ep009Shadow';
import {COVER010, EP010, Ep010Tree} from './Ep010Tree';
import {COVER011, EP011, Ep011Star} from './Ep011Star';
import {COVER012, EP012, Ep012Sled} from './Ep012Sled';

type Ep = {id: string; key: string; duration: number; Comp: React.FC; cover: {frame: number; title: string; sub: string}};
export const EPISODES: Ep[] = [
  {...EP001, Comp: Ep001Kite, cover: COVER001},
  {...EP002, Comp: Ep002Snowman, cover: COVER002},
  {...EP003, Comp: Ep003Balloon, cover: COVER003},
  {...EP004, Comp: Ep004Seed, cover: COVER004},
  {...EP005, Comp: Ep005Puddle, cover: COVER005},
  {...EP006, Comp: Ep006NightLight, cover: COVER006},
  {...EP007, Comp: Ep007Cake, cover: COVER007},
  {...EP008, Comp: Ep008Rainbow, cover: COVER008},
  {...EP009, Comp: Ep009Shadow, cover: COVER009},
  {...EP010, Comp: Ep010Tree, cover: COVER010},
  {...EP011, Comp: Ep011Star, cover: COVER011},
  {...EP012, Comp: Ep012Sled, cover: COVER012},
];

// Обкладинка — окрема композиція тієї ж довжини; кадр задається при рендері (--frame).
const Cover: React.FC<{ep: Ep}> = ({ep}) => {
  const t = THEMES.paper;
  const strip: React.CSSProperties = {fontFamily: t.text.font, color: t.text.color, background: t.text.bg, boxShadow: t.text.shadow, borderRadius: 6, textAlign: 'center'};
  return (
    <Frame bg={t.sky[1]}>
      <CoverCtx.Provider value={true}>
        <ep.Comp />
      </CoverCtx.Provider>
      <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
        <div style={{...strip, fontSize: ep.cover.title.length <= 13 ? 150 : 124, lineHeight: 1.0, maxWidth: 960, padding: '26px 46px 34px', transform: 'rotate(-2.5deg)'}}>{ep.cover.title}</div>
        <div style={{...strip, fontSize: 56, padding: '8px 30px 12px', transform: 'rotate(3deg)'}}>{ep.cover.sub}</div>
      </div>
    </Frame>
  );
};

export const EpisodeCompositions: React.FC = () => (
  <>
    {EPISODES.map((ep) => (
      <React.Fragment key={ep.id}>
        <Composition id={ep.id} component={ep.Comp} durationInFrames={ep.duration} fps={30} width={1080} height={1920} />
        <Composition id={`${ep.id}Cover`} component={() => <Cover ep={ep} />} durationInFrames={ep.duration} fps={30} width={1080} height={1920} />
      </React.Fragment>
    ))}
  </>
);
