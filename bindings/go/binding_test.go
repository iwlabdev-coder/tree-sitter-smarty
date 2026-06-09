package tree_sitter_smarty_test

import (
	"testing"

	tree_sitter "github.com/smacker/go-tree-sitter"
	"github.com/tree-sitter/tree-sitter-smarty"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_smarty.Language())
	if language == nil {
		t.Errorf("Error loading Smarty grammar")
	}
}
