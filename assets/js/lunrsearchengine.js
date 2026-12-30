---
layout: null
sitemap: false
---
{% comment %} Data only. Loaded by site.js the first time search is opened. {% endcomment %}
window.searchDocuments = [
{% for post in site.posts %}  {"url": {{ post.url | prepend: site.baseurl | jsonify }}, "title": {{ post.title | jsonify }}, "date": {{ post.date | date: "%-d %b %Y" | jsonify }}, "body": {{ post.content | markdownify | strip_html | normalize_whitespace | jsonify }}},
{% endfor %}  {"url": "{{ site.baseurl }}/about", "title": "About the book and the blog", "date": "", "body": "The Phantom CISO manages cybersecurity risk and programs without the official title of a CISO."}
];
