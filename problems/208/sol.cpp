#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

int main(){std::string s,o;rl(s);size_t i=0;while(i<s.size()){size_t j=i;while(j<s.size()&&s[j]==s[i])j++;o+=s[i];if(j-i>1)o+=std::to_string(j-i);i=j;}puts(o.c_str());}
