#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*83);
 if(t==1){puts("4\n1 3\n2 5\n5 6\n10 13");return 0;} if(t==2){puts("1\n0 1000000000");return 0;}
 int n=t<5?10:200000; long long M=t<5?30:1000000000; printf("%d\n",n);
 for(int i=0;i<n;i++){ long long a,b;
  if(t==7){ a=2LL*i*2000; b=a+2000; } // all disjoint gaps
  else if(t==8){ a=(long long)i*5000; b=a+5000; } // all touching
  else if(t==9){ a=r()%1000; b=1000000000-r()%1000; }
  else { long long len=1+r()%(t==6?10000:(M/ (t<5?5:50))); a=r()%(M); b=min(M,a+len); if(a==b) a--; }
  printf("%lld %lld\n",a,b); } }
