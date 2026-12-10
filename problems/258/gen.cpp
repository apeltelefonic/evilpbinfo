#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*691);
if(t==1){puts("3\n1 4\n2 6\n7 9");return 0;}
if(t==2){puts("1\n5 5");return 0;}
int n=t<5?10:100000;printf("%d\n",n);long long L=t<5?30:1000000000;int W=t==5?0:t==6?10:t==7?1000000:t==8?100000000:1000;
for(int i=0;i<n;i++){long long a=(long long)(r()%(2*L+1))-L,b=a+(W?(long long)(r()%W):0);if(t<5)b=a+r()%8;if(b>L)b=L;printf("%lld %lld\n",a,b);}}
