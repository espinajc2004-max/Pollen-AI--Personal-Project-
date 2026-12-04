import type { Metadata } from "next";
import styled from "styled-components";
import { ICON_NAMES, Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { Category, Demo, Demos, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Icons",
};

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
  margin-top: 16px;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    justify-items: center;
    gap: 8px;
    margin: 0;
    padding: 16px 8px 12px;
    border: ${theme.border} solid ${theme.color.border};
    border-radius: ${theme.radius.md};
    color: ${theme.color.ink};
  }

  code {
    font-size: ${theme.text.small};
    text-align: center;
    overflow-wrap: anywhere;
  }
`;

export default function IconsPage() {
  return (
    <Section>
      <h2>Icons</h2>
      <Intro>
        <code>src/components/ui/media/Icon.tsx</code>. Google <strong>Material Symbols Rounded</strong>, weight 600
        (rounded like Nunito, bold like our text). <code>{'<Icon name="home" />'}</code>. Only the icons listed in{" "}
        <code>ICON_NAMES</code> are loaded; to add one, find its name at fonts.google.com/icons and add it to that list.
      </Intro>

      <Category>Sizes</Category>
      <Demos>
        <Demo>
          <Icon name="school" size="sm" />
          <figcaption>
            <code>{'size="sm"'}</code> · 20px, in buttons and menus
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="school" />
          <figcaption>
            <code>{'size="md"'}</code> (default) · 24px
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="school" size="lg" />
          <figcaption>
            <code>{'size="lg"'}</code> · 32px
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="school" size="xl" />
          <figcaption>
            <code>{'size="xl"'}</code> · 48px, empty states
          </figcaption>
        </Demo>
      </Demos>

      <Category>Outline vs filled</Category>
      <Intro>
        Outline by default; <code>filled</code> for "on / selected / active" (like Duolingo's nav).
      </Intro>
      <Demos>
        <Demo>
          <Icon name="home" size="lg" color="blue" />
          <figcaption>Outline · not active</figcaption>
        </Demo>
        <Demo>
          <Icon name="home" size="lg" color="blue" filled />
          <figcaption>
            <code>filled</code> · active
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="favorite" size="lg" color="pink" filled />
          <figcaption>Hearts · pink, filled</figcaption>
        </Demo>
      </Demos>

      <Category>Theme colors</Category>
      <Intro>
        <code>color</code> takes a theme color name. Default = the text color around it. Same meaning as the palette:
        blue main, gold rewards, pink attention, green success.
      </Intro>
      <Demos>
        <Demo>
          <Icon name="menu_book" size="lg" color="blue" filled />
          <figcaption>
            <code>{'color="blue"'}</code> · lessons
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="local_fire_department" size="lg" color="gold" filled />
          <figcaption>
            <code>{'color="gold"'}</code> · streak. Gold is too light alone (1.5:1): always put the number or word next
            to it
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="bolt" size="lg" color="gold" filled />
          <figcaption>
            <code>{'color="gold"'}</code> · XP
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="check_circle" size="lg" color="green" filled />
          <figcaption>
            <code>{'color="green"'}</code> · correct
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="error" size="lg" color="pink" filled />
          <figcaption>
            <code>{'color="pink"'}</code> · wrong / error
          </figcaption>
        </Demo>
        <Demo>
          <Icon name="settings" size="lg" color="muted" label="Settings" />
          <figcaption>
            <code>{'color="muted" label="Settings"'}</code> · icon alone (no word next to it) needs a <code>label</code>
          </figcaption>
        </Demo>
      </Demos>

      <Category>All icons ({ICON_NAMES.length})</Category>
      <Grid>
        {ICON_NAMES.map((name) => (
          <li key={name}>
            <Icon name={name} />
            <code>{name}</code>
          </li>
        ))}
      </Grid>
    </Section>
  );
}
