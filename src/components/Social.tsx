import { socials } from "@/data/profile";
import { socialIcons } from "@/lib/icons";

export function Social({
  containerStyles,
  iconStyles,
}: {
  containerStyles: string;
  iconStyles: string;
}) {
  return (
    <div className={containerStyles}>
      {socials.map((item) => (
        <a
          key={item.url}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={iconStyles}
        >
          {socialIcons[item.icon]}
        </a>
      ))}
    </div>
  );
}
