#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

static bool L(char c){return (c>='a'&&c<='z')||(c>='A'&&c<='Z');}
static bool V(char c){c|=32;return c=='a'||c=='e'||c=='i'||c=='o'||c=='u';}
int main(){std::string s,b;rl(s);int bv=-1;size_t i=0;while(i<s.size()){if(!L(s[i])){i++;continue;}size_t j=i;int v=0;while(j<s.size()&&L(s[j])){v+=V(s[j]);j++;}if(v>bv){bv=v;b=s.substr(i,j-i);}i=j;}puts(b.c_str());}
