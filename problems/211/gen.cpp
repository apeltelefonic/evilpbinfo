#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*421);
if(t==1){puts("Ana, are... 3 mere!!");return 0;}
if(t==2){puts("...123 !!");return 0;}
if(t==3){puts("cuvant");return 0;}
int n=t<5?60:100000;string s;string sep=t==6?" ":" ,.;!?-0123456789";
while((int)s.size()<n){int L=r()%8+1;for(int i=0;i<L;i++)s+=(r()%2?'a':'A')+r()%26;int K=r()%3+1;for(int i=0;i<K;i++)s+=sep[r()%sep.size()];}
s.resize(n);puts(s.c_str());}
