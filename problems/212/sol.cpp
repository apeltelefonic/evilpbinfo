#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

#include <algorithm>
static bool L(char c){return (c>='a'&&c<='z')||(c>='A'&&c<='Z');}
int main(){std::string s;rl(s);size_t i=0;while(i<s.size()){if(!L(s[i])){i++;continue;}size_t j=i;while(j<s.size()&&L(s[j]))j++;std::reverse(s.begin()+i,s.begin()+j);i=j;}puts(s.c_str());}
