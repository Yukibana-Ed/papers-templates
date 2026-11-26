#set document(title: "The Title of Your Paper", author: ("First Author", "Second Author"))
#set page(paper: "a4", margin: 2.5cm, numbering: "1")
#set text(size: 11pt, lang: "en")
#set par(justify: true)
#set heading(numbering: "1.1")
#set math.equation(numbering: "(1)")
#show heading: set block(above: 1.4em, below: 0.8em)

#align(center)[
  #text(size: 18pt, weight: "bold")[The Title of Your Paper]
  #v(0.6em)
  First Author #h(2em) Second Author
  #v(0.3em)
  #text(size: 10pt, fill: luma(90))[#datetime.today().display("[month repr:long] [day], [year]")]
]

#v(1em)
#pad(x: 2.5em)[
  #set text(size: 10pt)
  #align(center)[*Abstract*]
  State the question, what you did, and what you found, in four or five sentences.
  A reader who stops here should know whether the rest is worth their time.
]

= Introduction
Say why the question matters and what is known already @knuth1984.
End with the contribution of this paper in one sentence.

= Method
Describe what you did so that someone else could do it again.
Equations are numbered when they are referred to:
$ y_i = beta_0 + beta_1 x_i + epsilon_i $ <model>

= Results
@results summarises the results of the model in @model.

#figure(
  table(
    columns: 3,
    stroke: none,
    align: (left, right, right),
    table.hline(),
    [*Condition*], [*Mean*], [*SD*],
    table.hline(stroke: 0.5pt),
    [Control], [41.2], [6.3],
    [Treatment], [19.4], [4.1],
    table.hline(),
  ),
  caption: [Time to the first correct answer, in minutes.],
) <results>

= Discussion
Interpret the results, name the limits of the study, and say what comes next.

#bibliography("references.bib")
