#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*85);
 if(t==1){puts("6\n3 1 4 1 5 9");return 0;} if(t==2){puts("1\n666");return 0;}
 int n=t<5?15:200000; printf("%d\n",n);
 for(int i=0;i<n;i++){ long long x=1+r()%(t<5?5:1000000000);
  if(t==6) x=1000000000-i; if(t==7) x=7; if(t==8) x=i+1; if(t==9) x=(i==n-1)?1000000000:1000000000-1-i%2*0-i; if(t==10) x=(i%2)?1:1000000000-i;
  printf("%lld%c",x,i+1==n?'\n':' '); } }
