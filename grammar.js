module.exports = grammar({
  name: 'smarty',

  extras: $ => [
    $.comment,
    /\s+/,
  ],

  rules: {
    template: $ => repeat($._smarty),

    _smarty: $ => choice(
      $.inline,
      $.assign,
      $.translate,
      $.include,
      $.block,
      $.text,
      $.foreach,
      $.if,
      $.nocache,
      // $.literal,
    ),

    _nested: $ => choice(
      $.inline,
      $.assign,
      $.translate,
      $.include,
      $.text,
      $.foreach,
      $.if,
      $.nocache,
    ),

    comment: $ => token(seq('{*', /([^*]|\*+[^*}])*/, '*}')),

    inline: $ => seq(
      '{',
      alias($._expr, $.php),
      repeat(seq(
        '|',
        $.modifier,
      )),
      '}'
    ),

    _expr: $ => /[^|}]+/,

    include: $ => seq(
      '{include',
      repeat($.parameter),
      '}',
    ),

    block: $ => seq(
      '{block',
      repeat($.parameter),
      '}',
      alias(repeat($._nested), $.body),
      '{/block}',
    ),

    foreach: $ => seq(
      '{foreach',
      alias(/\$[^\s]+/, $.variable),
      'as',
      alias(/\$[^\s=}]+/, $.variable),
      optional(seq(
        '=>',
        alias(/\$[^}]+/, $.variable),
      )),
      '}',
      field('body', alias(repeat($._nested), $.body)),
      field('alternative', optional($.foreach_else)),
      '{/foreach}',
    ),

    foreach_else: $ => seq(
      '{foreachelse}',
      alias(repeat($._nested), $.body),
    ),

    if: $ => seq(
      '{if',
      field('condition', alias(/[^}]+/, $.text)),
      '}',
      field('body', alias(repeat($._nested), $.body)),
      repeat(field('alternative', $.else_if)),
      optional(field('alternative', $.else)),
      '{/if}',
    ),

    else_if: $ => seq(
      '{elseif',
      field('condition', alias(/[^}]+/, $.text)),
      '}',
      field('body', alias(repeat($._nested), $.body)),
    ),

    else: $ => seq(
      '{else}',
      field('body', alias(repeat($._nested), $.body)),
    ),

    nocache: $ => seq(
      '{nocache}',
      field('body', alias(repeat($._nested), $.body)),
      '{/nocache}',
    ),

    // literal: $ => seq(
    //   '{literal}',
    //   field('body', alias(repeat($._smarty), $.text)),
    //   '{/literal}',
    // ),

    modifier: $ => seq(
      /[^|:}]+/,
      repeat(seq(
        ':',
        alias(/[^|:}]+/, $.parameter),
      )),
    ),

    assign: $ => seq(
      '{assign',
      repeat1($.parameter),
      '}',
    ),

    translate: $ => seq(
      '{l ',
      repeat1($.parameter),
      '}',
    ),

    parameter: $ => seq(
      field('key', alias(/[a-zA-Z_][a-zA-Z0-9_]*/, $.attribute)),
      token.immediate('='),
      field('value', $._value),
    ),

    _value: $ => choice(
      $.string,
      alias($._code, $.php),
    ),

    string: $ => choice(
      seq("'", optional(alias(/([^'\\]|\\.)*/, $.string_content)), "'"),
      seq('"', optional(alias(/([^"\\]|\\.)*/, $.string_content)), '"'),
    ),

    _code: $ => token(/(\[[^\]]*\]|[A-Za-z_]\w*\([^)]*\)|\$[\w.\[\]]+|[^\s'"}|]+)/),

    text: $ => token(prec(-1, /([^{]|\{[ \t\r\n])+/)),
  },
});
