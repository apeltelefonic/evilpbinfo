#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

int main(){std::string s;rl(s);int c=0;bool in=false;for(char ch:s){bool l=(ch>='a'&&ch<='z')||(ch>='A'&&ch<='Z');if(l&&!in)c++;in=l;}printf("%d\n",c);}
