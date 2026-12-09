#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*81);
 if(t==1){puts("4\nGigel 13\nIonel 666\nMaria 666\nCostel 7");return 0;} if(t==2){puts("1\nZ 0");return 0;}
 int n=t<5?10:1000; printf("%d\n",n);
 for(int i=0;i<n;i++){ string w; int L=1+r()%30; for(int j=0;j<L;j++) w+=(j?'a':'A')+r()%26; long long p=r()%1000000001; if(t==3||t==8) p=r()%3; if(t==9) p=1000000000; if(t==10) p=i; printf("%s %lld\n",w.c_str(),p); } }
