export default function decorate(block) {
  const rows = [...block.children];

  const image = rows[0]?.querySelector('picture');
  const title = rows[1]?.textContent.trim();
  const description = rows[2]?.textContent.trim();
  const link = rows[3]?.querySelector('a');

  block.innerHTML = '';

  const content = document.createElement('div');
  content.className = 'banner-content';

  if (title) {
    const heading = document.createElement('h2');
    heading.textContent = title;
    content.append(heading);
  }

  if (description) {
    const paragraph = document.createElement('p');
    paragraph.textContent = description;
    content.append(paragraph);
  }

  if (link) {
    link.className = 'banner-cta';
    content.append(link);
  }

  if (image) {
    const imageWrapper = document.createElement('div');
    imageWrapper.className = 'banner-image';
    imageWrapper.append(image);

    block.append(content, imageWrapper);
  } else {
    block.append(content);
  }
}