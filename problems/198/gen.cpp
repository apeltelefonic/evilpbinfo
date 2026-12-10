#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*347);
if(t==1){puts("3\n5 2\n10 0\n60 30");return 0;}
int q=t<4?60:100000;printf("%d\n",q);
for(int i=0;i<q;i++){int n,k;if(t==2){n=i;k=i/2;}else if(t==3){n=60;k=i%61;}else{n=r()%61;k=r()%(n+1);}if(t==9){n=60;k=30;}printf("%d %d\n",n,k);}}
