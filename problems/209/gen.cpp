#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*409);
if(t==1){puts("Am 3 cazane si 25 de demoni, plus 007 spioni.");return 0;}
if(t==2){puts("niciun numar aici!");return 0;}
if(t==3){puts("000000000999999999x0");return 0;}
int n=t<5?60:100000;string s;while((int)s.size()<n-12){if(r()%3==0){int L=r()%(t>=8?9:4)+1;string d;for(int i=0;i<L;i++)d+='0'+r()%10;if(t==9&&r()%2)d="000"+d;s+=d;s+=" abcxyz.,-"[r()%10];}
 else{int L=r()%6+1;for(int i=0;i<L;i++)s+=" abcxyz.,-"[r()%10];}}
if(t==10){s="";while((int)s.size()<n-12)s+="999999999 ";}
puts(s.c_str());}
