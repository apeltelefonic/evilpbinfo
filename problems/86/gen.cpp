#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*86);
 if(t==1){puts("7 3\n2 6 -1 -6 4 0 1");return 0;} if(t==2){puts("1 1\n-1000000000");return 0;}
 int n=t<5?15:500000; int K[]={0,0,0,4,15,1,250000,500000,1000,300000,2}; int k=K[t]; if(t==3)k=4;
 printf("%d %d\n",n,k);
 for(int i=0;i<n;i++){ long long x=(long long)(r()%2000000001)-1000000000; if(t==3) x=x%5;
  if(t==7) x=-1000000000+i; if(t==8) x=1000000000-i; if(t==9) x=(i%2)?-5:5;
  printf("%lld%c",x,i+1==n?'\n':' '); } }
