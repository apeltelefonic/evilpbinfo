#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*401);
if(t==1){puts("aaabccdddd");return 0;}
if(t==2){puts("z");return 0;}
if(t==3){puts(string(1000000,'a').c_str());return 0;}
int n=t<5?30:1000000;string s;while((int)s.size()<n){char ch='a'+r()%(t==6?2:t==7?26:4);int L=t==8?1:r()%(t==9?1000:5)+1;s+=string(L,ch);}s.resize(n);puts(s.c_str());}
