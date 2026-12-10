#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*433);
if(t==1){puts("Diavolul a ocupat iadul");return 0;}
if(t==2){puts("xyz");return 0;}
if(t==3){puts("brr grr ok");return 0;}
int n=t<5?60:100000;string s;string sep=" ,.!";
while((int)s.size()<n-20){int L=r()%10+1;for(int i=0;i<L;i++)s+=(r()%2?'a':'A')+r()%26;s+=sep[r()%sep.size()];}
if(t==9)s+=" AEIOUaeiouAEIOUaeiou";puts(s.c_str());}
