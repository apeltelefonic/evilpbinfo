#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*839);
if(t==1){puts("3\n12 97 1000000");return 0;}
int n=t<4?30:100000;printf("%d\n",n);
for(int i=0;i<n;i++){int x;if(t==2)x=i+2;else if(t==4)x=9999991;else if(t==5)x=1<<23;else if(t==6)x=2*3*5*7*11*13*17*19;else x=r()%(t==3?1000:9999999)+2;printf("%d ",x);}puts("");}
