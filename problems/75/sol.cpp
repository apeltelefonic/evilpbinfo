#include <bits/stdc++.h>
using namespace std;
int main(){ string s; getline(cin,s); while(!s.empty()&&(s.back()=='\r'||s.back()=='\n')) s.pop_back(); int c=0; for(char&ch:s) if(strchr("aeiou",ch)&&ch){ c++; ch='*'; } printf("%d\n%s\n",c,s.c_str()); }
