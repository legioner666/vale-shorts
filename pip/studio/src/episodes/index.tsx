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
import {COVER013, EP013, Ep013Fireworks} from './Ep013Fireworks';
import {COVER016, EP016, Ep016Sneeze} from './Ep016Sneeze';
import {COVER017, EP017, Ep017Bubble} from './Ep017Bubble';
import {COVER018, EP018, Ep018Sleep} from './Ep018Sleep';
import {COVER019, EP019, Ep019Ice} from './Ep019Ice';
import {COVER020, EP020, Ep020Birthday} from './Ep020Birthday';
import {COVER021, EP021, Ep021PuddleZipper} from './Ep021PuddleZipper';
import {COVER022, EP022, Ep022HiccupDrum} from './Ep022HiccupDrum';
import {COVER023, EP023, Ep023BackwardFootprints} from './Ep023BackwardFootprints';
import {COVER024, EP024, Ep024Sticker} from './Ep024Sticker';
import {COVER025, EP025, Ep025Mitten} from './Ep025Mitten';
import {COVER026, EP026, Ep026Stamp} from './Ep026Stamp';
import {COVER027, EP027, Ep027Glasses} from './Ep027Glasses';

export type Ep = {id: string; key: string; duration: number; Comp: React.FC; cover: {frame: number; title: string; sub: string}};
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
  {...EP013, Comp: Ep013Fireworks, cover: COVER013},
  {...EP016, Comp: Ep016Sneeze, cover: COVER016},
  {...EP017, Comp: Ep017Bubble, cover: COVER017},
  {...EP018, Comp: Ep018Sleep, cover: COVER018},
  {...EP019, Comp: Ep019Ice, cover: COVER019},
  {...EP020, Comp: Ep020Birthday, cover: COVER020},
  {...EP021, Comp: Ep021PuddleZipper, cover: COVER021},
  {...EP022, Comp: Ep022HiccupDrum, cover: COVER022},
  {...EP023, Comp: Ep023BackwardFootprints, cover: COVER023},
  {...EP024, Comp: Ep024Sticker, cover: COVER024},
  {...EP025, Comp: Ep025Mitten, cover: COVER025},
  {...EP026, Comp: Ep026Stamp, cover: COVER026},
  {...EP027, Comp: Ep027Glasses, cover: COVER027},
];

// Обкладинка — окрема композиція тієї ж довжини; кадр задається при рендері (--frame).
export const Cover: React.FC<{ep: Ep}> = ({ep}) => {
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
