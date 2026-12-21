// Original composition IDs retained for reproducible renders.
import {DTABLE, DTABLE_COVER, DraftTable} from './DraftTable';
import {DSCARF, DSCARF_COVER, DraftScarf} from './DraftScarf';
import {DBUTTONS, DBUTTONS_COVER, DraftButtons} from './DraftButtons';
import {DBRIDGE, DBRIDGE_COVER, DraftBridge} from './DraftBridge';
import React from 'react';
import {Composition} from 'remotion';
import {Cover, Ep} from '../index';
import {COVER_MAP, DRAFT_MAP, MapDraft} from './MapDraft';
import {COVER_PAINT, DRAFT_PAINT, PaintDraft} from './PaintDraft';
import {COVER_SOCK, DRAFT_SOCK, SockDraft} from './SockDraft';
import {COVER_PUZZLE, DRAFT_PUZZLE, PuzzleDraft} from './PuzzleDraft';
import {ConfettiDraft, COVER_CONFETTI, DRAFT_CONFETTI} from './ConfettiDraft';
import {COVER_LEAF, DRAFT_LEAF, LeafDraft} from './LeafDraft';
import {COVER_CRACKER, CrackerDraft, DRAFT_CRACKER} from './CrackerDraft';
import {COVER_ELEVATOR, DRAFT_ELEVATOR, ElevatorDraft} from './ElevatorDraft';
import {COVER_ORANGE, DRAFT_ORANGE, OrangeDraft} from './OrangeDraft';
import {COVER_FISH, DRAFT_FISH, FishDraft} from './FishDraft';
import {BellDraft, COVER_BELL, DRAFT_BELL} from './BellDraft';
import {BookmarkDraft, COVER_BOOKMARK, DRAFT_BOOKMARK} from './BookmarkDraft';
import {COVER_HAT, DRAFT_HAT, HatDraft} from './HatDraft';
import {COVER_TRAY, DRAFT_TRAY, TrayDraft} from './TrayDraft';
import {BookDraft, COVER_BOOK, DRAFT_BOOK} from './BookDraft';
import {COVER_CARD, DRAFT_CARD, PostcardDraft} from './PostcardDraft';

export const DRAFTS: Ep[] = [
  {...DTABLE, Comp: DraftTable, cover: DTABLE_COVER},
  {...DSCARF, Comp: DraftScarf, cover: DSCARF_COVER},
  {...DBUTTONS, Comp: DraftButtons, cover: DBUTTONS_COVER},
  {...DBRIDGE, Comp: DraftBridge, cover: DBRIDGE_COVER},
  {...DRAFT_MAP, Comp: MapDraft, cover: COVER_MAP},
  {...DRAFT_PUZZLE, Comp: PuzzleDraft, cover: COVER_PUZZLE},
  {...DRAFT_SOCK, Comp: SockDraft, cover: COVER_SOCK},
  {...DRAFT_PAINT, Comp: PaintDraft, cover: COVER_PAINT},
  {...DRAFT_CONFETTI, Comp: ConfettiDraft, cover: COVER_CONFETTI},
  {...DRAFT_LEAF, Comp: LeafDraft, cover: COVER_LEAF},
  {...DRAFT_CRACKER, Comp: CrackerDraft, cover: COVER_CRACKER},
  {...DRAFT_ELEVATOR, Comp: ElevatorDraft, cover: COVER_ELEVATOR},
  {...DRAFT_HAT, Comp: HatDraft, cover: COVER_HAT},
  {...DRAFT_TRAY, Comp: TrayDraft, cover: COVER_TRAY},
  {...DRAFT_BOOK, Comp: BookDraft, cover: COVER_BOOK},
  {...DRAFT_CARD, Comp: PostcardDraft, cover: COVER_CARD},
  {...DRAFT_ORANGE, Comp: OrangeDraft, cover: COVER_ORANGE},
  {...DRAFT_FISH, Comp: FishDraft, cover: COVER_FISH},
  {...DRAFT_BELL, Comp: BellDraft, cover: COVER_BELL},
  {...DRAFT_BOOKMARK, Comp: BookmarkDraft, cover: COVER_BOOKMARK},
];

export const DraftCompositions: React.FC = () => (
  <>
    {DRAFTS.map((ep) => (
      <React.Fragment key={ep.id}>
        <Composition id={ep.id} component={ep.Comp} durationInFrames={ep.duration} fps={30} width={1080} height={1920} />
        <Composition id={`${ep.id}Cover`} component={() => <Cover ep={ep} />} durationInFrames={ep.duration} fps={30} width={1080} height={1920} />
      </React.Fragment>
    ))}
  </>
);
